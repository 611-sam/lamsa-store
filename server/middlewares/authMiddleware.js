const { promisify } = require("util")
const jwt = require("jsonwebtoken")
const AppError = require("../utils/AppError")
const User = require("../features/users/users.model")

const jwtVerify = promisify(jwt.verify)

const auth = async (req, res, next) => {
  try {
    const header = req.headers.authorization
    if (!header) throw new AppError(401, "you are not authenticated, please sign in first")
    if (!header.startsWith("Bearer ")) throw new AppError(401, "invalid token, please sign in again")

    const token = header.split(" ")[1]
    const payload = await jwtVerify(token, process.env.SECRET_KEY)
    const user = await User.findById(payload._id)
    if (!user) throw new AppError(401, "this account no longer exists")
    if (user.tokenVersion !== payload.tokenVersion) {
      throw new AppError(401, "your session has expired, please sign in again")
    }

    req.user = user
    next()
  } catch (error) {
    next(error)
  }
}

/** Attach the user when a token is present, but never block the request. */
const optionalAuth = async (req, res, next) => {
  if (!req.headers.authorization) return next()
  try {
    const payload = await jwtVerify(req.headers.authorization.split(" ")[1], process.env.SECRET_KEY)
    req.user = await User.findById(payload._id)
  } catch (error) {
    req.user = undefined
  }
  next()
}

module.exports = auth
module.exports.optionalAuth = optionalAuth
