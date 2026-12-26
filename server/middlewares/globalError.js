const AppError = require("../utils/AppError")
const cleanupImage = require("../utils/cleanupImage")

const normalise = (error) => {
  if (error.name === "CastError") return new AppError(400, `"${error.path}" has an invalid value`)
  if (error.code === 11000) {
    const [field, value] = Object.entries(error.keyValue || {})[0] || ["field", ""]
    return new AppError(409, `${field} "${value}" is already taken`)
  }
  if (error.name === "ValidationError") {
    return new AppError(400, Object.values(error.errors).map((item) => item.message).join(", "))
  }
  if (error.name === "TokenExpiredError") return new AppError(401, "your session expired, please sign in again")
  if (error.name === "JsonWebTokenError") return new AppError(401, "invalid token, please sign in again")
  if (error.type === "entity.parse.failed") return new AppError(400, "the request body is not valid JSON")
  if (error.code === "LIMIT_FILE_SIZE") return new AppError(400, "the image must be smaller than 5MB")
  return error
}

const globalError = (err, req, res, next) => {
  const error = normalise(err)

  if (req.file) {
    cleanupImage(req).catch(() => {})
  }

  const status = error.status || 500
  if (status >= 500) console.error(error)

  const body = {
    success: false,
    message: status >= 500 ? "something went wrong on the server" : error.message
  }
  if (process.env.ENVIRONMENT === "development" && status >= 500) body.stack = error.stack

  res.status(status).json(body)
}

module.exports = globalError
