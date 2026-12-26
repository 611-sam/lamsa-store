const router = require("express").Router()
const { upload } = require("../../config/cloudinary")
const auth = require("../../middlewares/authMiddleware")
const restrictTo = require("../../middlewares/restrictTo")
const validate = require("../../middlewares/validator")
const { addProduct, editProduct } = require("../../validations/product.validations")
const reviewsRouter = require("../reviews/reviews.route")
const controller = require("./products.controller")

router.route("/")
  .get(controller.getAllProducts)
  .post(auth, restrictTo("admin"), upload("products").single("image"), validate(addProduct), controller.createProduct)

router.get("/get-states", controller.getStates)
router.get("/deleted-products", auth, restrictTo("admin"), controller.getDeletedProducts)
router.get("/slug/:slug", controller.getOneProductBySlug)

// Reviews belong to one product.
router.use("/:productId/reviews", reviewsRouter)

router.route("/:id")
  .get(controller.getOneProduct)
  .patch(auth, restrictTo("admin"), upload("products").single("image"), validate(editProduct), controller.updateProduct)
  .delete(auth, restrictTo("admin"), controller.deleteProduct)

router.patch("/:id/soft-delete", auth, restrictTo("admin"), controller.softDeleteProduct)
router.patch("/:id/restore", auth, restrictTo("admin"), controller.restoreProduct)

module.exports = router
