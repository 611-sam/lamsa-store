const router = require("express").Router()
const auth = require("../../middlewares/authMiddleware")
const restrictTo = require("../../middlewares/restrictTo")
const StatsService = require("./stats.service")

router.get("/overview", auth, restrictTo("admin"), async (req, res) => {
  const data = await StatsService.overview()
  res.status(200).json({ success: true, data })
})

module.exports = router
