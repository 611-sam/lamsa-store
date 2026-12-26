const yup = require("yup")

// The shop now sells women's clothing, makeup and skincare. The old three
// values stay accepted so products created before the change still validate.
const categories = ["clothing", "makeup", "skincare", "clothes", "electronics", "sports"]

const addProduct = yup.object({
  name: yup
    .string()
    .trim()
    .required("name is required")
    .min(3, "name must be 3 characters or more")
    .max(60, "name must be under 60 characters"),
  price: yup
    .number()
    .typeError("price must be a number")
    .required("price is required")
    .positive("price must be greater than zero"),
  compareAtPrice: yup.number().typeError("compareAtPrice must be a number").min(0).optional(),
  stock: yup
    .number()
    .typeError("stock must be a number")
    .integer("stock must be a whole number")
    .min(0, "stock cannot be negative")
    .default(0),
  category: yup
    .string()
    .required("category is required")
    .oneOf(categories, 'pick a valid category'),
  description: yup
    .string()
    .trim()
    .required("description is required")
    .min(10, "description must be 10 characters or more")
    .max(1200, "description must be under 1200 characters"),
  tags: yup.string().trim().max(160).optional()
})

const editProduct = yup.object({
  name: yup.string().trim().min(3, "name must be 3 characters or more").max(60).optional(),
  price: yup.number().typeError("price must be a number").positive("price must be greater than zero").optional(),
  compareAtPrice: yup.number().typeError("compareAtPrice must be a number").min(0).optional(),
  stock: yup.number().typeError("stock must be a number").integer().min(0).optional(),
  sold: yup.number().typeError("sold must be a number").integer().min(0).optional(),
  category: yup.string().oneOf(categories, "pick a valid category").optional(),
  description: yup.string().trim().min(10, "description must be 10 characters or more").max(1200).optional(),
  tags: yup.string().trim().max(160).optional()
})

module.exports = { addProduct, editProduct, categories }
