const CouponsService = require("./coupons.service")

exports.listCoupons = async (req, res) => {
  const coupons = await CouponsService.list()
  res.status(200).json({ success: true, results: coupons.length, data: coupons })
}

exports.createCoupon = async (req, res) => {
  const coupon = await CouponsService.create(req.body)
  res.status(201).json({ success: true, message: "coupon created", data: coupon })
}

exports.updateCoupon = async (req, res) => {
  const coupon = await CouponsService.update(req.params.id, req.body)
  res.status(200).json({ success: true, message: "coupon updated", data: coupon })
}

exports.deleteCoupon = async (req, res) => {
  await CouponsService.remove(req.params.id)
  res.status(204).send()
}

exports.checkCoupon = async (req, res) => {
  const result = await CouponsService.check(req.body.code, req.body.subtotal)
  res.status(200).json({ success: true, data: result })
}
