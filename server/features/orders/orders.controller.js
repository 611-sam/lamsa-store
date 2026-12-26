const OrdersService = require("./orders.service")

exports.createOrder = async (req, res) => {
  const order = await OrdersService.create(req.user, req.body)
  res.status(201).json({ success: true, message: "your order is placed", data: order })
}

exports.myOrders = async (req, res) => {
  const orders = await OrdersService.listMine(req.user)
  res.status(200).json({ success: true, results: orders.length, data: orders })
}

exports.getOrder = async (req, res) => {
  const order = await OrdersService.getOne(req.params.id, req.user)
  res.status(200).json({ success: true, data: order })
}

exports.deleteOrder = async (req, res) => {
  await OrdersService.remove(req.params.id)
  res.status(200).json({ success: true, message: "order deleted" })
}

exports.listOrders = async (req, res) => {
  const { orders, total, page, limit } = await OrdersService.listAll(req.query)
  res.status(200).json({ success: true, results: orders.length, ordersCount: total, page, limit, data: orders })
}

exports.updateStatus = async (req, res) => {
  const order = await OrdersService.updateStatus(req.params.id, req.body.status)
  res.status(200).json({ success: true, message: `order is now ${order.status}`, data: order })
}
