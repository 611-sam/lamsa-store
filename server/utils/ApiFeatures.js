const mongoose = require("mongoose")
const filterFields = require("./filterFields")

const OPERATORS = ["gte", "gt", "lte", "lt", "ne", "in"]
const EXCLUDED = ["page", "sort", "limit", "fields", "skip", "search", "keyword"]

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

class ApiFeatures {
  constructor(query, queryStr = {}) {
    this.query = query
    this.queryStr = queryStr || {}
    this.filterQuery = {}
    this.searchQuery = {}
  }

  filter() {
    const plain = {}
    for (const [key, value] of Object.entries(this.queryStr)) {
      if (EXCLUDED.includes(key)) continue
      if (key.startsWith("$")) continue
      // An empty query value means "no filter", not "match nothing".
      if (value === "" || value === null || value === undefined) continue
      plain[key] = value
    }

    const serialised = JSON.stringify(plain).replace(
      /\b(gte|gt|lte|lt|ne|in)\b/g,
      (match) => `$${match}`
    )
    const parsed = JSON.parse(serialised)

    // Keep only operators we support, then hand mongoose a filter we built.
    const clean = {}
    for (const [key, value] of Object.entries(parsed)) {
      if (value && typeof value === "object" && !Array.isArray(value)) {
        const allowed = {}
        for (const [operator, operand] of Object.entries(value)) {
          const name = operator.replace("$", "")
          if (!OPERATORS.includes(name)) continue
          allowed[operator] = name === "in" && !Array.isArray(operand)
            ? String(operand).split(",")
            : operand
        }
        if (Object.keys(allowed).length) clean[key] = allowed
        continue
      }
      clean[key] = value
    }

    this.filterQuery = clean
    this.query = this.query.find(mongoose.trusted(clean))
    return this
  }

  sort() {
    const sortBy = this.queryStr.sort
    if (sortBy) {
      const parsed = String(sortBy)
        .split(",")
        .map((field) => field.trim())
        .filter((field) => /^-?[a-zA-Z_][a-zA-Z0-9_]*$/.test(field))
        .join(" ")
      this.query = this.query.sort(parsed || "-createdAt")
    } else {
      this.query = this.query.sort("-createdAt -_id")
    }
    return this
  }

  fields() {
    if (this.queryStr.fields) {
      const selected = filterFields(this.queryStr.fields, ["createdAt", "updatedAt"])
      if (selected) this.query = this.query.select(selected)
    } else {
      this.query = this.query.select("-__v")
    }
    return this
  }

  search() {
    const keyword = this.queryStr.search || this.queryStr.keyword
    if (keyword && String(keyword).trim()) {
      const pattern = escapeRegex(String(keyword).trim())
      this.searchQuery = {
        $or: [
          { name: { $regex: pattern, $options: "i" } },
          { description: { $regex: pattern, $options: "i" } }
        ]
      }
      this.query = this.query.find(this.searchQuery)
    }
    return this
  }

  pagination() {
    const page = Math.max(parseInt(this.queryStr.page, 10) || 1, 1)
    const limit = Math.min(Math.max(parseInt(this.queryStr.limit, 10) || 12, 1), 100)
    this.page = page
    this.limit = limit
    this.query = this.query.skip((page - 1) * limit).limit(limit)
    return this
  }

  /** Count for the current filters, ignoring pagination. */
  async count(model) {
    return model.countDocuments({
      isDeleted: false,
      ...this.filterQuery,
      ...this.searchQuery
    })
  }
}

module.exports = ApiFeatures
