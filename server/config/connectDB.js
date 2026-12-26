const mongoose = require("mongoose")

// Query safety lives in ApiFeatures: it whitelists the operators it accepts and
// hands mongoose a filter it built itself. sanitizeFilter is deliberately off,
// because it wraps every operator object in $eq and breaks legitimate filters
// such as { stock: { $lte: 5 } } or { _id: { $in: ids } }.
mongoose.set("strictQuery", true)

const connectDB = async () => {
  const uri = process.env.DATABASE_URL
  if (!uri) throw new Error("DATABASE_URL is missing from the environment")

  try {
    const con = await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 })
    console.log(`Database connected: ${con.connection.name} @ ${con.connection.host}`)
    return con
  } catch (error) {
    console.error("Database connection failed:", error.message)
    throw error
  }
}

module.exports = connectDB
