const ReviewsService = require("./reviews.service")

exports.listReviews = async (req, res) => {
  const { reviews, ratingAverage, ratingCount } = await ReviewsService.listForProduct(req.params.productId)
  res.status(200).json({ success: true, results: reviews.length, ratingAverage, ratingCount, data: reviews })
}

exports.saveReview = async (req, res) => {
  const { review, ratingAverage, ratingCount } = await ReviewsService.saveReview(
    req.params.productId,
    req.user,
    req.body
  )
  res.status(201).json({
    success: true,
    message: "thanks for reviewing this piece",
    ratingAverage,
    ratingCount,
    data: review
  })
}

exports.removeReview = async (req, res) => {
  const message = await ReviewsService.removeReview(req.params.productId, req.params.reviewId, req.user)
  res.status(200).json({ success: true, message })
}
