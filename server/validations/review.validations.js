const yup = require("yup")

const reviewSchema = yup.object({
  rating: yup
    .number()
    .typeError("rating must be a number")
    .required("a rating is required")
    .integer("rating must be a whole number")
    .min(1, "rating is from 1 to 5")
    .max(5, "rating is from 1 to 5"),
  comment: yup.string().trim().max(600, "keep the review under 600 characters").default("")
})

module.exports = { reviewSchema }
