const AppError = require("../../utils/AppError")
const Product = require("../products/products.model")
const Coupon = require("../coupons/coupons.model")
const Order = require("./orders.model")

const SHIPPING_FLAT = Number(process.env.SHIPPING_FLAT ?? 60)
const FREE_SHIPPING_FROM = Number(process.env.FREE_SHIPPING_FROM ?? 2000)
const STATUS_FLOW = ["pending", "confirmed", "shipped", "delivered", "cancelled"]

class OrdersService {
  static shippingFor(itemsTotal) {
    return itemsTotal >= FREE_SHIPPING_FROM || itemsTotal === 0 ? 0 : SHIPPING_FLAT
  }

  static async create(user, body) {
    const wanted = new Map()
    const options = new Map()
    for (const line of body.items) {
      const id = String(line.product)
      wanted.set(id, (wanted.get(id) || 0) + Number(line.quantity))
      if (line.option) options.set(id, String(line.option).slice(0, 60))
    }

    const ids = [...wanted.keys()]
    const products = await Product.find({ _id: { $in: ids } })
    if (products.length !== ids.length) throw new AppError(400, "one of the items is no longer in the store")

    const items = []
    let itemsTotal = 0
    for (const product of products) {
      const quantity = wanted.get(String(product._id))
      if (product.stock < quantity) {
        throw new AppError(400, `only ${product.stock} left of "${product.name}"`)
      }
      items.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity,
        image: product.image?.url || "",
        option: options.get(String(product._id)) || ""
      })
      itemsTotal += product.price * quantity
    }

    // Coupon is checked before stock moves so a bad code never costs anyone stock.
    let coupon = null
    let discount = 0
    if (body.couponCode) {
      coupon = await Coupon.findOne({ code: String(body.couponCode).toUpperCase().trim() })
      if (!coupon) throw new AppError(400, "this coupon code does not exist")
      const problem = coupon.isUsable()
      if (problem) throw new AppError(400, problem)
      if (itemsTotal < coupon.minSubtotal) {
        throw new AppError(400, `this coupon needs a subtotal of at least ${coupon.minSubtotal}`)
      }
      discount = coupon.discountFor(itemsTotal)
    }

    const shipping = this.shippingFor(itemsTotal)
    const total = Math.max(itemsTotal + shipping - discount, 0)

    // Take the stock first, one guarded update per item, and put back what we took
    // if any later item fails. No transactions: they need a replica set.
    const taken = []
    try {
      for (const item of items) {
        const result = await Product.findOneAndUpdate(
          { _id: item.product, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity, sold: item.quantity } },
          { returnDocument: "after" }
        )
        if (!result) throw new AppError(409, `"${item.name}" just sold out, please update your cart`)
        taken.push(item)
      }

      const order = await Order.create({
        user: user._id,
        items,
        itemsTotal,
        shipping,
        discount,
        couponCode: coupon ? coupon.code : "",
        total,
        status: "pending",
        paymentMethod: body.paymentMethod || "cash_on_delivery",
        shippingAddress: body.shippingAddress,
        statusHistory: [{ status: "pending", at: new Date() }]
      })

      if (coupon) {
        await Coupon.updateOne({ _id: coupon._id }, { $inc: { usedCount: 1 } })
      }

      return order
    } catch (error) {
      await Promise.all(
        taken.map((item) =>
          Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity, sold: -item.quantity } }
          ).catch(() => {})
        )
      )
      throw error
    }
  }

  static async listMine(user) {
    return Order.find({ user: user._id }).sort("-createdAt").limit(50)
  }

  static async getOne(id, user) {
    const order = await Order.findById(id)
    if (!order) throw new AppError(404, "no order has this number")
    if (user.role !== "admin" && String(order.user) !== String(user._id)) {
      throw new AppError(403, "this order belongs to another account")
    }
    return order
  }

  static async listAll(query) {
    const filter = {}
    if (query.status && STATUS_FLOW.includes(query.status)) filter.status = query.status

    const page = Math.max(parseInt(query.page, 10) || 1, 1)
    const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), 100)

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate("user", "name email")
        .sort("-createdAt")
        .skip((page - 1) * limit)
        .limit(limit),
      Order.countDocuments(filter)
    ])

    return { orders, total, page, limit }
  }

  /** Remove one order for good, used by the admin to clear test or duplicate rows. */
  static async remove(id) {
    const order = await Order.findById(id)
    if (!order) throw new AppError(404, "no order has this number")

    // A deleted order still has to put its stock back on the shelf.
    if (order.status !== "cancelled") {
      await Promise.all(
        order.items.map((item) =>
          Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity, sold: -item.quantity } }
          ).catch(() => {})
        )
      )
    }

    await order.deleteOne()
    return order
  }

  static async updateStatus(id, status) {
    const order = await Order.findById(id)
    if (!order) throw new AppError(404, "no order has this number")
    if (order.status === status) return order
    if (order.status === "cancelled" && status !== "pending") {
      throw new AppError(400, "a cancelled order cannot move forward")
    }

    // Moving to cancelled returns the stock to the shelf.
    if (status === "cancelled" && order.status !== "cancelled") {
      await Promise.all(
        order.items.map((item) =>
          Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity, sold: -item.quantity } }
          ).catch(() => {})
        )
      )
    }

    order.status = status
    order.statusHistory.push({ status, at: new Date() })
    await order.save()
    return order
  }
}

module.exports = OrdersService
module.exports.STATUS_FLOW = STATUS_FLOW
module.exports.SHIPPING_FLAT = SHIPPING_FLAT
module.exports.FREE_SHIPPING_FROM = FREE_SHIPPING_FROM
