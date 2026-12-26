const router = require("express").Router()
const { upload } = require("../../config/cloudinary")
const auth = require("../../middlewares/authMiddleware")
const restrictTo = require("../../middlewares/restrictTo")
const validate = require("../../middlewares/validator")
const { updateMeSchema } = require("../../validations/user.validations")
const controller = require("./users.controller")

router.get("/", auth, restrictTo("admin"), controller.getAllUsers)
router.get("/deleted-Users", auth, restrictTo("admin"), controller.getDeletedUsers)

// The signed-in person's own account and wishlist.
router.patch("/me", auth, upload("Users").single("image"), validate(updateMeSchema), controller.updateMe)
router.get("/me/wishlist", auth, controller.getWishlist)
router.post("/me/wishlist/:productId", auth, controller.addToWishlist)
router.delete("/me/wishlist/:productId", auth, controller.removeFromWishlist)

router.get("/slug/:slug", auth, restrictTo("admin"), controller.getOneUserBySlug)
router.get("/:id", auth, restrictTo("admin"), controller.getOneUser)
router.patch("/:id", auth, upload("Users").single("image"), validate(updateMeSchema), controller.updateUser)
router.delete("/:id", auth, restrictTo("admin"), controller.deleteUser)
router.patch("/:id/soft-delete", auth, restrictTo("admin"), controller.softDeleteUser)

module.exports = router
