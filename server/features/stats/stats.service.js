const Order = require("../orders/orders.model")
const Product = require("../products/products.model")
const User = require("../users/users.model")
const Review = require("../reviews/reviews.model")

const LOW_STOCK = 5

class StatsService {
  static async overview() {
    const since = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000)
    since.setHours(0, 0, 0, 0)

    const [products, users, reviews, orders, revenueAgg, byStatus, lowStock, topProducts, recentOrders, daily] =
      await Promise.all([
        Product.countDocuments({ isDeleted: false }),
        User.countDocuments({ isDeleted: false }),
        Review.countDocuments({}),
        Order.countDocuments({}),
        Order.aggregate([
          { $match: { status: { $ne: "cancelled" } } },
          { $group: { _id: null, revenue: { $sum: "$total" }, items: { $sum: { $size: "$items" } } } }
        ]),
        Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
        Product.find({ isDeleted: false, stock: { $lte: LOW_STOCK } })
          .sort("stock")
          .limit(6)
          .select("name stock price category image"),
        Product.find({ isDeleted: false }).sort("-sold").limit(5).select("name sold price image category"),
        Order.find().sort("-createdAt").limit(5).populate("user", "name email"),
        Order.aggregate([
          { $match: { createdAt: { $gte: since }, status: { $ne: "cancelled" } } },
          {
            $group: {
              _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
              revenue: { $sum: "$total" },
              orders: { $sum: 1 }
            }
          },
          { $sort: { _id: 1 } }
        ])
      ])

    const revenue = revenueAgg[0]?.revenue || 0
    const itemsSold = revenueAgg[0]?.items || 0

    return {
      products,
      users,
      reviews,
      orders,
      revenue,
      itemsSold,
      averageOrderValue: orders ? Math.round(revenue / orders) : 0,
      ordersByStatus: byStatus.map((row) => ({ status: row._id, count: row.count })),
      lowStock,
      topProducts,
      recentOrders,
      daily: daily.map((row) => ({ date: row._id, revenue: row.revenue, orders: row.orders }))
    }
  }
}

module.exports = StatsService
