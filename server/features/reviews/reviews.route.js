const router = require("express").Router({ mergeParams: true })
const auth = require("../../middlewares/authMiddleware")
const validate = require("../../middlewares/validator")
const { reviewSchema } = require("../../validations/review.validations")
const controller = require("./reviews.controller")

router.get("/", controller.listReviews)
router.post("/", auth, validate(reviewSchema), controller.saveReview)
router.delete("/:reviewId", auth, controller.removeReview)

module.exports = router
