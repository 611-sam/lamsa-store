const mongoose = require("mongoose")

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    image: { type: String, default: "" },
    // The size, shade or volume the customer chose, as shown on the product page.
    option: { type: String, default: "" }
  },
  { _id: false }
)

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: {
      type: [orderItemSchema],
      validate: [(items) => items.length > 0, "an order needs at least one item"]
    },
    itemsTotal: { type: Number, required: true, min: 0 },
    shipping: { type: Number, default: 0, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    couponCode: { type: String, default: "" },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["pending", "confirmed", "shipped", "delivered", "cancelled"],
      default: "pending"
    },
    paymentMethod: { type: String, enum: ["cash_on_delivery"], default: "cash_on_delivery" },
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      city: { type: String, required: true },
      street: { type: String, required: true },
      notes: { type: String, default: "" }
    },
    statusHistory: [
      {
        status: { type: String },
        at: { type: Date, default: Date.now },
        _id: false
      }
    ]
  },
  {
    timestamps: true,
    versionKey: false
  }
)

orderSchema.pre("save", function () {
  if (!this.orderNumber) {
    const stamp = Date.now().toString(36).toUpperCase().slice(-6)
    const random = Math.floor(Math.random() * 1296).toString(36).toUpperCase().padStart(2, "0")
    this.orderNumber = `LM-${stamp}${random}`
  }
  if (!this.statusHistory.length) this.statusHistory.push({ status: this.status, at: new Date() })
})

const Order = mongoose.model("Order", orderSchema)

module.exports = Order
