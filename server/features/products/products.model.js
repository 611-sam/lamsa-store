const mongoose = require("mongoose")
const slugify = require("slugify")

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "name is required"],
      unique: true,
      minLength: [3, "name must be 3 characters or more"],
      maxLength: [60, "name must be under 60 characters"]
    },
    slug: { type: String, index: true },
    price: {
      type: Number,
      required: [true, "price is required"],
      min: [1, "price must be a positive number"]
    },
    compareAtPrice: {
      type: Number,
      min: [0, "compareAtPrice cannot be negative"]
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, "stock cannot be negative"]
    },
    sold: { type: Number, default: 0, min: 0 },
    image: {
      url: { type: String, required: [true, "image url is required"] },
      public_id: { type: String, required: [true, "image public_id is required"] }
    },
    category: {
      type: String,
      required: [true, "category is required"],
      enum: ["clothing", "makeup", "skincare", "clothes", "electronics", "sports"]
    },
    description: {
      type: String,
      required: [true, "description is required"],
      minLength: [10, "description must be 10 characters or more"]
    },
    tags: [{ type: String, trim: true, maxLength: 20 }],
    // Size, shade or volume choices. Each option is one label with its values,
    // so clothing can offer sizes and makeup can offer shades without new fields.
    options: [
      {
        _id: false,
        label: { type: String, required: true, maxLength: 30 },
        values: [{ type: String, trim: true, maxLength: 30 }]
      }
    ],
    ratingAverage: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
    isDeleted: { type: Boolean, default: false, select: false },
    deletedAt: { type: Date }
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform: (doc, ret) => {
        delete ret.isDeleted
        return ret
      }
    }
  }
)

productSchema.index({ name: "text", description: "text" })

productSchema.pre(/^find/, function () {
  const filter = this.getFilter()
  if (filter.isDeleted === undefined) filter.isDeleted = false
})

productSchema.pre("save", function () {
  if (this.isModified("name")) this.slug = slugify(this.name, { lower: true })
})

productSchema.pre("findOneAndUpdate", function () {
  const update = this.getUpdate() || {}
  const name = update.name ?? update.$set?.name
  if (name) this.set("slug", slugify(name, { lower: true }))
})

const Product = mongoose.model("Product", productSchema)

module.exports = Product
