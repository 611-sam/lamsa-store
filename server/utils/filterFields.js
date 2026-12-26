const filterFields = (fields, excludedData = []) => {
  const blackList = ["isDeleted", "deletedAt", "__v", ...excludedData]
  if (!fields) return ""
  return fields
    .split(",")
    .map((field) => field.trim())
    .filter((field) => field && !blackList.includes(field))
    .join(" ")
}

module.exports = filterFields
