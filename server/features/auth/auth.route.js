const router = require("express").Router()
const auth = require("../../middlewares/authMiddleware")
const validate = require("../../middlewares/validator")
const {
  signupSchema,
  loginSchema,
  emailSchema,
  confirmSchema,
  passwordSchema
} = require("../../validations/auth.validations")
const {
  signup,
  confirmEmail,
  resendOTP,
  login,
  getMe,
  forgetPassword,
  resetPassword
} = require("./auth.controller")

router.post("/signup", validate(signupSchema), signup)
router.post("/resend-otp", validate(emailSchema), resendOTP)
router.post("/confirm-email", validate(confirmSchema), confirmEmail)
router.post("/login", validate(loginSchema), login)
router.post("/forgot-password", validate(emailSchema), forgetPassword)
// Kept as an alias so older clients keep working.
router.post("/forget-password", validate(emailSchema), forgetPassword)
router.post("/reset-password/:token", validate(passwordSchema), resetPassword)
router.patch("/reset-password/:token", validate(passwordSchema), resetPassword)
router.get("/me", auth, getMe)

module.exports = router
