const cloudinary = require("cloudinary").v2
const multer = require("multer")
const { CloudinaryStorage } = require("multer-storage-cloudinary")

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRET
})

const ALLOWED = ["jpg", "jpeg", "png", "webp"]

const upload = (folder) => {
  const storage = new CloudinaryStorage({
    cloudinary,
    params: (req, file) => {
      const cleanName = String(file.originalname || "image")
        .split(".")[0]
        .replace(/[^a-zA-Z0-9]/g, "_")
        .slice(0, 60)
      return {
        folder: `E-commerce/${folder || "general"}`,
        allowed_formats: ALLOWED,
        public_id: `${cleanName}_${Date.now()}`,
        overwrite: true,
        transformation: [{ width: 900, height: 900, crop: "limit", quality: "auto" }]
      }
    }
  })

  return multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      if (!file.mimetype || !file.mimetype.startsWith("image/")) {
        return cb(new Error("the uploaded file must be an image"))
      }
      cb(null, true)
    }
  })
}

module.exports = { cloudinary, upload }
