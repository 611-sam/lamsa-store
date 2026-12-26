const AppError = require("../utils/AppError")

const restrictTo = (...roles) => (req, res, next) => {
  if (!req.user) return next(new AppError(401, "you are not authenticated, please sign in first"))
  if (roles.includes(req.user.role)) return next()
  return next(new AppError(403, "this action is for store admins only"))
}

module.exports = restrictTo
