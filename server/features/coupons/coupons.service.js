const AppError = require("../../utils/AppError")
const Coupon = require("./coupons.model")

class CouponsService {
  static async list() {
    return Coupon.find().sort("-createdAt").limit(100)
  }

  static async create(body) {
    const code = String(body.code).toUpperCase().trim()
    const existing = await Coupon.findOne({ code })
    if (existing) throw new AppError(409, "a coupon with this code already exists")
    return Coupon.create({ ...body, code })
  }

  static async update(id, body) {
    const coupon = await Coupon.findByIdAndUpdate(id, body, { returnDocument: "after", runValidators: true })
    if (!coupon) throw new AppError(404, "no coupon has this id")
    return coupon
  }

  static async remove(id) {
    const coupon = await Coupon.findByIdAndDelete(id)
    if (!coupon) throw new AppError(404, "no coupon has this id")
  }

  /** Check a code against a cart subtotal without spending it. */
  static async check(code, subtotal) {
    const coupon = await Coupon.findOne({ code: String(code).toUpperCase().trim() })
    if (!coupon) throw new AppError(400, "this coupon code does not exist")

    const problem = coupon.isUsable()
    if (problem) throw new AppError(400, problem)
    if (subtotal < coupon.minSubtotal) {
      throw new AppError(400, `this coupon needs a subtotal of at least ${coupon.minSubtotal}`)
    }

    return {
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      description: coupon.description,
      discount: coupon.discountFor(subtotal)
    }
  }
}

module.exports = CouponsService
