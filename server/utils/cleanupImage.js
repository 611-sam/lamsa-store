const { cloudinary } = require("../config/cloudinary")

/** Remove any uploaded image that belongs to a request that then failed. */
const cleanupImage = (req) => {
  const files = [
    ...(req?.file ? [req.file] : []),
    ...(Array.isArray(req?.files) ? req.files : req?.files ? Object.values(req.files).flat() : [])
  ]
  if (!files.length) return Promise.resolve()
  return Promise.all(
    files.map(async (file) => {
      if (!file?.filename) return
      try {
        await cloudinary.uploader.destroy(file.filename)
      } catch (error) {
        console.error(`cloudinary cleanup failed: ${error.message}`)
      }
    })
  )
}

module.exports = cleanupImage
