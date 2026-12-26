const UserService = require("./users.service")

exports.getAllUsers = async (req, res) => {
  const { users, usersCount, page, limit } = await UserService.getAllUsers(req.query)
  res.status(200).json({
    success: true,
    results: users.length,
    usersCount,
    page,
    limit,
    data: users
  })
}

exports.getDeletedUsers = async (req, res) => {
  const users = await UserService.getDeletedUsers()
  res.status(200).json({ success: true, results: users.length, data: users })
}

exports.getOneUser = async (req, res) => {
  const user = await UserService.getOneUser(req.params.id)
  res.status(200).json({ success: true, data: user })
}

exports.getOneUserBySlug = async (req, res) => {
  const user = await UserService.getOneUserBySlug(req.params.slug)
  res.status(200).json({ success: true, data: user })
}

exports.updateUser = async (req, res) => {
  const user = await UserService.updateUser(req.params.id, req.body, req.file, req.user)
  res.status(200).json({ success: true, message: "account updated", data: user })
}

exports.updateMe = async (req, res) => {
  const user = await UserService.updateUser(req.user._id, req.body, req.file, req.user)
  res.status(200).json({ success: true, message: "profile updated", data: user })
}

exports.softDeleteUser = async (req, res) => {
  const user = await UserService.softDeleteUser(req.params.id)
  res.status(200).json({ success: true, message: "account disabled", data: user })
}

exports.deleteUser = async (req, res) => {
  await UserService.deleteUser(req.params.id)
  res.status(204).send()
}

exports.getWishlist = async (req, res) => {
  const products = await UserService.getWishlist(req.user)
  res.status(200).json({ success: true, results: products.length, data: products })
}

exports.addToWishlist = async (req, res) => {
  const products = await UserService.addToWishlist(req.user, req.params.productId)
  res.status(200).json({ success: true, message: "saved to your wishlist", results: products.length, data: products })
}

exports.removeFromWishlist = async (req, res) => {
  const products = await UserService.removeFromWishlist(req.user, req.params.productId)
  res.status(200).json({ success: true, message: "removed from your wishlist", results: products.length, data: products })
}
