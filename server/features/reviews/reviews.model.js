const mongoose = require("mongoose")

const reviewSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, maxLength: 600, default: "" }
  },
  { timestamps: true, versionKey: false }
)

// One review per person per product: posting again replaces your own review.
reviewSchema.index({ product: 1, user: 1 }, { unique: true })

reviewSchema.statics.refreshProductRating = async function (productId) {
  const [stats] = await this.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(String(productId)) } },
    { $group: { _id: "$product", average: { $avg: "$rating" }, count: { $sum: 1 } } }
  ])

  await mongoose.model("Product").findByIdAndUpdate(productId, {
    ratingAverage: stats ? Math.round(stats.average * 10) / 10 : 0,
    ratingCount: stats ? stats.count : 0
  })
}

const Review = mongoose.model("Review", reviewSchema)

module.exports = Review
