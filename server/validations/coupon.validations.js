const yup = require("yup")

const couponSchema = yup.object({
  code: yup
    .string()
    .trim()
    .uppercase()
    .required("code is required")
    .matches(/^[A-Z0-9_-]{3,30}$/, "use 3 to 30 letters, numbers, dash or underscore"),
  description: yup.string().trim().max(120).default(""),
  type: yup.string().oneOf(["percent", "fixed"]).default("percent"),
  value: yup.number().typeError("value must be a number").required("value is required").positive(),
  minSubtotal: yup.number().typeError("minSubtotal must be a number").min(0).default(0),
  maxUses: yup.number().typeError("maxUses must be a number").min(0).default(0),
  expiresAt: yup.date().optional().nullable(),
  isActive: yup.boolean().default(true)
})

const validateCouponSchema = yup.object({
  code: yup.string().trim().required("enter a coupon code"),
  subtotal: yup.number().typeError("subtotal must be a number").min(0).required("subtotal is required")
})

module.exports = { couponSchema, validateCouponSchema }
