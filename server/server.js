const chalk = require("chalk")
const app = require("./app")
const connectDB = require("./config/connectDB")

const port = Number(process.env.PORT) || 3000

const start = async () => {
  await connectDB()
  const server = app.listen(port, () => {
    console.log(chalk.bgMagentaBright(` Lamsa API is running on http://localhost:${port} `))
  })

  const shutdown = (signal) => {
    console.log(`\n${signal} received, closing the server`)
    server.close(() => process.exit(0))
  }
  process.on("SIGINT", () => shutdown("SIGINT"))
  process.on("SIGTERM", () => shutdown("SIGTERM"))
}

process.on("unhandledRejection", (error) => {
  console.error("Unhandled rejection:", error)
})

start().catch((error) => {
  console.error("The server could not start:", error.message)
  process.exit(1)
})
