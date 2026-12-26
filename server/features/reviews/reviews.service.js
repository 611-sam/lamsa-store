const AppError = require("../../utils/AppError")
const Product = require("../products/products.model")
const Review = require("./reviews.model")

class ReviewsService {
  static async listForProduct(productId) {
    const product = await Product.findById(productId)
    if (!product) throw new AppError(404, "no product has this id")

    const reviews = await Review.find({ product: productId }).sort("-createdAt").limit(50)
    return {
      reviews,
      ratingAverage: product.ratingAverage || 0,
      ratingCount: product.ratingCount || 0
    }
  }

  static async saveReview(productId, user, body) {
    const product = await Product.findById(productId)
    if (!product) throw new AppError(404, "no product has this id")

    const review = await Review.findOneAndUpdate(
      { product: productId, user: user._id },
      { rating: body.rating, comment: body.comment || "", name: user.name },
      { returnDocument: "after", upsert: true, runValidators: true, setDefaultsOnInsert: true }
    )

    await Review.refreshProductRating(productId)
    const fresh = await Product.findById(productId)

    return {
      review,
      ratingAverage: fresh.ratingAverage,
      ratingCount: fresh.ratingCount
    }
  }

  static async removeReview(productId, reviewId, user) {
    const review = await Review.findById(reviewId)
    if (!review) throw new AppError(404, "this review no longer exists")
    if (String(review.user) !== String(user._id) && user.role !== "admin") {
      throw new AppError(403, "you can only delete your own review")
    }

    await Review.findByIdAndDelete(reviewId)
    await Review.refreshProductRating(productId)
    return "review removed"
  }
}

module.exports = ReviewsService
