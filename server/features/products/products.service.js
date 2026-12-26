const AppError = require("../../utils/AppError")
const ApiFeatures = require("../../utils/ApiFeatures")
const { cloudinary } = require("../../config/cloudinary")
const Product = require("./products.model")

const EDITABLE = ["name", "price", "compareAtPrice", "stock", "sold", "category", "description"]

const parseTags = (value) => {
  if (!value) return []
  if (Array.isArray(value)) return value.map((tag) => String(tag).trim()).filter(Boolean).slice(0, 8)
  return String(value)
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 8)
}

const pick = (source, fields) => {
  const out = {}
  for (const field of fields) {
    if (source[field] !== undefined && source[field] !== "") out[field] = source[field]
  }
  return out
}

class ProductsService {
  static normaliseFilters(query = {}) {
    const next = { ...query }
    if (next.minPrice !== undefined && next.minPrice !== "") {
      next.price = { ...(next.price || {}), gte: next.minPrice }
      delete next.minPrice
    }
    if (next.maxPrice !== undefined && next.maxPrice !== "") {
      next.price = { ...(next.price || {}), lte: next.maxPrice }
      delete next.maxPrice
    }
    if (next.inStock === "true") {
      next.stock = { ...(next.stock || {}), gt: 0 }
      delete next.inStock
    }
    return next
  }

  static async getAllProducts(query) {
    const filters = this.normaliseFilters(query)
    const features = new ApiFeatures(Product.find(), filters)
      .filter()
      .search()
      .sort()
      .fields()
      .pagination()

    const products = await features.query
    const productsCount = await features.count(Product)

    return { products, productsCount, page: features.page, limit: features.limit }
  }

  static async getDeletedProducts() {
    return Product.find({ isDeleted: true }).select("+isDeleted")
  }

  static async getStates() {
    return Product.aggregate([
      { $match: { isDeleted: false } },
      { $sort: { price: -1 } },
      {
        $group: {
          _id: "$category",
          productsCount: { $sum: 1 },
          minPrice: { $min: "$price" },
          maxPrice: { $max: "$price" },
          avgPrice: { $avg: "$price" },
          totalStock: { $sum: "$stock" },
          mostExpensiveProduct: { $first: "$$ROOT" }
        }
      },
      {
        $project: {
          _id: 0,
          category: "$_id",
          productsCount: 1,
          minPrice: 1,
          maxPrice: 1,
          avgPrice: 1,
          totalStock: 1,
          mostExpensiveProduct: 1
        }
      },
      { $sort: { category: 1 } }
    ])
  }

  static async getOneProduct(id) {
    const product = await Product.findById(id)
    if (!product) throw new AppError(404, "no product has this id")
    return product
  }

  static async getOneProductBySlug(slug) {
    const product = await Product.findOne({ slug })
    if (!product) throw new AppError(404, "no product has this name")
    return product
  }

  static async createProduct(body, file) {
    if (!file) throw new AppError(400, "a product image is required")

    const data = pick(body, EDITABLE)
    data.tags = parseTags(body.tags)
    data.image = { url: file.path, public_id: file.filename }

    return Product.create(data)
  }

  static async updateProduct(id, body, file) {
    const product = await Product.findById(id)
    if (!product) throw new AppError(404, "no product has this id")

    const data = pick(body, EDITABLE)
    if (body.tags !== undefined) data.tags = parseTags(body.tags)

    const oldPublicId = product.image?.public_id
    if (file) data.image = { url: file.path, public_id: file.filename }

    const updated = await Product.findByIdAndUpdate(id, data, {
      returnDocument: "after",
      runValidators: true
    })

    if (file && oldPublicId) {
      try {
        await cloudinary.uploader.destroy(oldPublicId)
      } catch (error) {
        console.error(`could not delete the old image: ${error.message}`)
      }
    }

    return updated
  }

  static async softDeleteProduct(id) {
    const product = await Product.findByIdAndUpdate(
      id,
      { isDeleted: true, deletedAt: new Date() },
      { returnDocument: "after" }
    ).select("+isDeleted")
    if (!product) throw new AppError(404, "no product has this id")
    return product
  }

  static async restoreProduct(id) {
    const product = await Product.findOneAndUpdate(
      { _id: id, isDeleted: true },
      { isDeleted: false, deletedAt: undefined },
      { returnDocument: "after" }
    ).select("+isDeleted")
    if (!product) throw new AppError(404, "no deleted product has this id")
    return product
  }

  static async deleteProduct(id) {
    const product = await Product.findById(id).select("+isDeleted")
    if (!product) throw new AppError(404, "no product has this id")

    await Product.findByIdAndDelete(id)
    if (product.image?.public_id) {
      try {
        await cloudinary.uploader.destroy(product.image.public_id)
      } catch (error) {
        console.error(`could not delete the image: ${error.message}`)
      }
    }
  }
}

module.exports = ProductsService
