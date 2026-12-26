const mongoose = require("mongoose")

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, trim: true, maxLength: 120, default: "" },
    type: { type: String, enum: ["percent", "fixed"], default: "percent" },
    value: { type: Number, required: true, min: 1 },
    minSubtotal: { type: Number, default: 0, min: 0 },
    maxUses: { type: Number, default: 0, min: 0 },
    usedCount: { type: Number, default: 0, min: 0 },
    expiresAt: { type: Date },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true, versionKey: false }
)

couponSchema.methods.discountFor = function (subtotal) {
  if (this.type === "percent") return Math.round((subtotal * Math.min(this.value, 100)) / 100)
  return Math.min(this.value, subtotal)
}

couponSchema.methods.isUsable = function () {
  if (!this.isActive) return "this coupon is no longer active"
  if (this.expiresAt && this.expiresAt.getTime() < Date.now()) return "this coupon has expired"
  if (this.maxUses > 0 && this.usedCount >= this.maxUses) return "this coupon has reached its usage limit"
  return null
}

const Coupon = mongoose.model("Coupon", couponSchema)

module.exports = Coupon
