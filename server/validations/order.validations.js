const yup = require("yup")

const orderSchema = yup.object({
  items: yup
    .array()
    .of(
      yup.object({
        product: yup.string().required("each item needs a product id"),
        quantity: yup
          .number()
          .typeError("quantity must be a number")
          .integer("quantity must be a whole number")
          .min(1, "quantity must be at least 1")
          .max(20, "you cannot order more than 20 of one item")
          .required("quantity is required"),
        option: yup.string().trim().max(60).default("")
      })
    )
    .min(1, "your cart is empty")
    .required("your cart is empty"),
  couponCode: yup.string().trim().max(30).optional().default(""),
  paymentMethod: yup.string().oneOf(["cash_on_delivery"]).default("cash_on_delivery"),
  shippingAddress: yup
    .object({
      fullName: yup.string().trim().required("full name is required").min(3).max(60),
      phone: yup
        .string()
        .trim()
        .required("phone number is required")
        .matches(/^[0-9+\-\s()]{7,20}$/, "please enter a valid phone number"),
      city: yup.string().trim().required("city is required").max(60),
      street: yup.string().trim().required("street address is required").max(160),
      notes: yup.string().trim().max(240).optional().default("")
    })
    .required("a delivery address is required")
})

const statusSchema = yup.object({
  status: yup
    .string()
    .required("status is required")
    .oneOf(["pending", "confirmed", "shipped", "delivered", "cancelled"])
})

module.exports = { orderSchema, statusSchema }
