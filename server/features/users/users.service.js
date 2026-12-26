const AppError = require("../../utils/AppError")
const ApiFeatures = require("../../utils/ApiFeatures")
const { cloudinary } = require("../../config/cloudinary")
const User = require("./users.model")
const Product = require("../products/products.model")

const SELF_EDITABLE = ["name", "phone", "theme", "address"]

const pick = (source, fields) => {
  const out = {}
  for (const field of fields) {
    if (source[field] !== undefined && source[field] !== "") out[field] = source[field]
  }
  return out
}

class UserService {
  static async getAllUsers(query) {
    const features = new ApiFeatures(User.find(), query).filter().search().sort().fields().pagination()
    const users = await features.query
    const usersCount = await User.countDocuments({ isDeleted: false, ...features.filterQuery })
    return { users, usersCount, page: features.page, limit: features.limit }
  }

  static async getDeletedUsers() {
    return User.find({ isDeleted: true }).select("+isDeleted")
  }

  static async getOneUser(id) {
    const user = await User.findById(id)
    if (!user) throw new AppError(404, "no account has this id")
    return user
  }

  static async getOneUserBySlug(slug) {
    const user = await User.findOne({ slug })
    if (!user) throw new AppError(404, "no account has this name")
    return user
  }

  static async updateUser(id, body, file, actor) {
    const user = await User.findById(id)
    if (!user) throw new AppError(404, "no account has this id")

    const isSelf = String(actor?._id) === String(user._id)
    const isAdmin = actor?.role === "admin"
    if (!isSelf && !isAdmin) throw new AppError(403, "you can only edit your own account")

    const data = pick(body, SELF_EDITABLE)
    if (isAdmin && body.role && ["user", "admin"].includes(body.role)) data.role = body.role
    if (body.address) data.address = { ...(user.address?.toObject?.() || {}), ...body.address }

    const oldPublicId = user.image?.public_id
    if (file) data.image = { url: file.path, public_id: file.filename }

    const updated = await User.findByIdAndUpdate(id, data, {
      returnDocument: "after",
      runValidators: true
    })

    if (file && oldPublicId) {
      try {
        await cloudinary.uploader.destroy(oldPublicId)
      } catch (error) {
        console.error(`could not delete the old avatar: ${error.message}`)
      }
    }

    return updated
  }

  static async softDeleteUser(id) {
    const user = await User.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { returnDocument: "after" }
    ).select("+isDeleted")
    if (!user) throw new AppError(404, "no account has this id")
    return user
  }

  static async deleteUser(id) {
    const user = await User.findById(id)
    if (!user) throw new AppError(404, "no account has this id")
    await User.findByIdAndDelete(id)
    if (user.image?.public_id) {
      try {
        await cloudinary.uploader.destroy(user.image.public_id)
      } catch (error) {
        console.error(`could not delete the avatar: ${error.message}`)
      }
    }
  }

  static async getWishlist(user) {
    const fresh = await User.findById(user._id).populate("wishlist")
    return (fresh?.wishlist || []).filter((product) => product && !product.isDeleted)
  }

  static async addToWishlist(user, productId) {
    const product = await Product.findById(productId)
    if (!product) throw new AppError(404, "no product has this id")

    await User.updateOne({ _id: user._id }, { $addToSet: { wishlist: product._id } })
    return this.getWishlist(user)
  }

  static async removeFromWishlist(user, productId) {
    await User.updateOne({ _id: user._id }, { $pull: { wishlist: productId } })
    return this.getWishlist(user)
  }
}

module.exports = UserService
