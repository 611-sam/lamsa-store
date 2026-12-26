const mongoose = require("mongoose")
const slugify = require("slugify")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const { promisify } = require("util")

const jwtSign = promisify(jwt.sign)

const addressSchema = new mongoose.Schema(
  {
    fullName: { type: String, trim: true, maxLength: 60 },
    phone: { type: String, trim: true, maxLength: 24 },
    city: { type: String, trim: true, maxLength: 60 },
    street: { type: String, trim: true, maxLength: 160 },
    notes: { type: String, trim: true, maxLength: 240 }
  },
  { _id: false }
)

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "name is required"],
      unique: true,
      minLength: [3, "name must be 3 characters or more"],
      maxLength: [30, "name must be under 30 characters"]
    },
    slug: { type: String, lowercase: true },
    email: {
      type: String,
      required: [true, "email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "please enter a valid email"]
    },
    password: {
      type: String,
      required: [true, "password is required"],
      minLength: [8, "password must be 8 characters or more"],
      select: false
    },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    image: {
      url: String,
      public_id: String
    },
    phone: { type: String, trim: true, maxLength: 24 },
    address: { type: addressSchema, default: undefined },
    theme: { type: String, enum: ["dark", "light"], default: "dark" },
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
    isDeleted: { type: Boolean, default: false, select: false },
    confirmOTP: { type: String, select: false },
    confirmOTPExpired: { type: Date, select: false },
    isConfirmed: { type: Boolean, default: false },
    resetToken: { type: String, select: false },
    resetTokenExpired: { type: Date, select: false },
    tokenVersion: { type: Number, default: 1 }
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform: (doc, ret) => {
        delete ret.isDeleted
        delete ret.password
        delete ret.confirmOTP
        delete ret.confirmOTPExpired
        delete ret.resetToken
        delete ret.resetTokenExpired
        delete ret.wishlist
        return ret
      }
    }
  }
)

userSchema.pre(/^find/, function () {
  const filter = this.getFilter()
  if (filter.isDeleted === undefined) filter.isDeleted = false
})

userSchema.pre("save", async function () {
  if (this.isModified("name")) this.slug = slugify(this.name, { lower: true })
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, Number(process.env.SALT_ROUNDS) || 10)
  }
})

userSchema.pre("findOneAndUpdate", function () {
  const update = this.getUpdate() || {}
  const name = update.name ?? update.$set?.name
  if (name) this.set("slug", slugify(name, { lower: true }))
})

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password)
}

userSchema.methods.generateToken = async function () {
  return jwtSign(
    { _id: this._id, role: this.role, tokenVersion: this.tokenVersion },
    process.env.SECRET_KEY,
    { expiresIn: "7d" }
  )
}

const User = mongoose.model("User", userSchema)

module.exports = User
