const router = require("express").Router()
const auth = require("../../middlewares/authMiddleware")
const restrictTo = require("../../middlewares/restrictTo")
const validate = require("../../middlewares/validator")
const { orderSchema, statusSchema } = require("../../validations/order.validations")
const controller = require("./orders.controller")

router.post("/", auth, validate(orderSchema), controller.createOrder)
router.get("/my", auth, controller.myOrders)

router.get("/", auth, restrictTo("admin"), controller.listOrders)
router.patch("/:id/status", auth, restrictTo("admin"), validate(statusSchema), controller.updateStatus)
router.get("/:id", auth, controller.getOrder)
router.delete("/:id", auth, restrictTo("admin"), controller.deleteOrder)

module.exports = router
