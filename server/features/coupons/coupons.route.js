const router = require("express").Router()
const auth = require("../../middlewares/authMiddleware")
const restrictTo = require("../../middlewares/restrictTo")
const validate = require("../../middlewares/validator")
const { couponSchema, validateCouponSchema } = require("../../validations/coupon.validations")
const controller = require("./coupons.controller")

router.post("/validate", auth, validate(validateCouponSchema), controller.checkCoupon)

router.get("/", auth, restrictTo("admin"), controller.listCoupons)
router.post("/", auth, restrictTo("admin"), validate(couponSchema), controller.createCoupon)
router.patch("/:id", auth, restrictTo("admin"), controller.updateCoupon)
router.delete("/:id", auth, restrictTo("admin"), controller.deleteCoupon)

module.exports = router
