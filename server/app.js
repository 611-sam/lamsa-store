const fs = require("fs")
const path = require("path")

// One env file, at the repository root. server/.env still works as a fallback
// for anyone who keeps it beside the server.
require("dotenv").config({
  path: [path.resolve(__dirname, "../.env"), path.resolve(__dirname, ".env")]
})
const express = require("express")
const morgan = require("morgan")
const helmet = require("helmet")
const cors = require("cors")
const { rateLimit } = require("express-rate-limit")
const mongoose = require("mongoose")

const authRouter = require("./features/auth/auth.route")
const usersRouter = require("./features/users/users.route")
const productsRouter = require("./features/products/products.route")
const ordersRouter = require("./features/orders/orders.route")
const couponsRouter = require("./features/coupons/coupons.route")
const statsRouter = require("./features/stats/stats.route")
const globalError = require("./middlewares/globalError")

const app = express()

const allowedOrigins = [
  "http://localhost:4200",
  "http://127.0.0.1:4200",
  ...(process.env.CLIENT_ORIGIN || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
]

app.set("trust proxy", 1)
app.set("query parser", "extended")

app.use(
  helmet({
    // The Angular build is served from here in production, so its inline styles
    // and the images hosted on Cloudinary must stay allowed.
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" }
  })
)

app.use(
  cors({
    origin: (origin, callback) => {
      const localDev = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin || "")
      if (!origin || allowedOrigins.includes(origin) || localDev) return callback(null, true)
      callback(new Error(`origin ${origin} is not allowed`))
    }
  })
)

app.use(express.json({ limit: "200kb" }))
app.use(morgan(process.env.ENVIRONMENT === "test" ? "tiny" : "dev"))

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: Number(process.env.RATE_LIMIT_MAX) || 1000,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "too many requests, please try again in a few minutes" }
  })
)

app.get("/api/health", (req, res) => {
  const states = ["disconnected", "connected", "connecting", "disconnecting"]
  res.status(200).json({
    success: true,
    status: "ok",
    database: states[mongoose.connection.readyState] || "unknown",
    uptime: Math.round(process.uptime())
  })
})

app.use("/api/auth", authRouter)
app.use("/api/users", usersRouter)
app.use("/api/products", productsRouter)
app.use("/api/orders", ordersRouter)
app.use("/api/coupons", couponsRouter)
app.use("/api/stats", statsRouter)

// In production the Angular build is served by this same server, so one
// process runs the whole store.
const clientDist = path.join(__dirname, "..", "client", "dist", "lamsa", "browser")
const clientIndex = path.join(clientDist, "index.html")

if (fs.existsSync(clientIndex)) {
  app.use(express.static(clientDist))
  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api")) return next()
    res.sendFile(clientIndex)
  })
}

app.use((req, res) => {
  if (req.path.startsWith("/api")) {
    return res.status(404).json({ success: false, message: `no route for ${req.method} ${req.path}` })
  }
  res.status(404).sendFile(path.join(__dirname, "public", "error.html"))
})

app.use(globalError)

module.exports = app
