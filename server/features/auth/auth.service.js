const crypto = require("crypto")
const bcrypt = require("bcryptjs")
const { customAlphabet } = require("nanoid")
const AppError = require("../../utils/AppError")
const sendEmail = require("../../utils/sendEmail")
const User = require("../users/users.model")

const otp = customAlphabet("0123456789", 6)
const hashToken = (value) => crypto.createHash("sha256").update(value).digest("hex")

class AuthService {
  static async signup(body) {
    const { name, email, password } = body

    const existing = await User.findOne({ email })
    if (existing) throw new AppError(409, "this email is already registered")

    const code = otp()
    const user = await User.create({
      name,
      email,
      password,
      confirmOTP: await bcrypt.hash(code, Number(process.env.SALT_ROUNDS) || 10),
      confirmOTPExpired: new Date(Date.now() + 10 * 60 * 1000)
    })

    // delivered is false when the server only printed the code (MAIL_MODE=console)
    const mailSent = await sendEmail(user.email, "Confirm your email", user.name, code).then(
      (info) => info?.delivered !== false,
      () => false
    )

    return { user, mailSent }
  }

  static async resendOTP(body) {
    const user = await User.findOne({ email: body.email }).select("+confirmOTP +confirmOTPExpired")
    if (!user) throw new AppError(404, "no account uses this email")
    if (user.isConfirmed) throw new AppError(400, "this email is already confirmed")

    const code = otp()
    user.confirmOTP = await bcrypt.hash(code, Number(process.env.SALT_ROUNDS) || 10)
    user.confirmOTPExpired = new Date(Date.now() + 10 * 60 * 1000)
    await user.save()

    try {
      await sendEmail(user.email, "Your new confirmation code", user.name, code)
    } catch (error) {
      // The person is standing on the confirmation screen: say the mail failed.
      throw new AppError(502, "we could not send a new code, try again in a minute")
    }
    return "a new code was sent"
  }

  static async confirmEmail(body) {
    const { email, confirmOTP } = body
    const user = await User.findOne({ email }).select("+confirmOTP +confirmOTPExpired")
    if (!user) throw new AppError(404, "no account uses this email")
    if (user.isConfirmed) throw new AppError(400, "this email is already confirmed")
    if (!user.confirmOTP || !user.confirmOTPExpired) throw new AppError(400, "there is no code to confirm, ask for a new one")

    if (user.confirmOTPExpired.getTime() < Date.now()) throw new AppError(400, "this code has expired, ask for a new one")

    const matches = await bcrypt.compare(String(confirmOTP), user.confirmOTP)
    if (!matches) throw new AppError(400, "this code is not correct")

    user.isConfirmed = true
    user.confirmOTP = undefined
    user.confirmOTPExpired = undefined
    await user.save()

    return "email confirmed, you can sign in now"
  }

  static async login(body) {
    const { email, password } = body
    const user = await User.findOne({ email }).select("+password")
    if (!user) throw new AppError(400, "email or password is not correct")
    if (!user.isConfirmed) throw new AppError(403, "confirm your email before signing in")

    const matches = await user.comparePassword(password)
    if (!matches) throw new AppError(400, "email or password is not correct")

    return { token: await user.generateToken(), user }
  }

  static async forgetPassword(body) {
    const user = await User.findOne({ email: body.email })
    // Always the same answer, so the endpoint cannot be used to discover accounts.
    const answer = "if that email is registered, a reset link is on its way"

    if (!user) return answer

    const rawToken = crypto.randomBytes(32).toString("hex")
    user.resetToken = hashToken(rawToken)
    user.resetTokenExpired = new Date(Date.now() + 10 * 60 * 1000)
    await user.save()

    const base = process.env.FRONTEND_LINK || "http://localhost:4200"
    try {
      await sendEmail(user.email, "Reset your password", user.name, `${base}/auth/reset-password/${rawToken}`)
    } catch (error) {
      throw new AppError(502, "we could not send the reset email, write to hello@lamsa.store")
    }

    return answer
  }

  static async resetPassword(req) {
    const { token } = req.params
    const { password } = req.body
    if (!token) throw new AppError(400, "this reset link is not valid")

    const user = await User.findOne({ resetToken: hashToken(token) }).select("+resetToken +resetTokenExpired")
    if (!user) throw new AppError(400, "this reset link is not valid or was already used")
    if (!user.resetTokenExpired || user.resetTokenExpired.getTime() < Date.now()) {
      throw new AppError(400, "this reset link has expired, request a new one")
    }

    user.password = password
    user.resetToken = undefined
    user.resetTokenExpired = undefined
    user.tokenVersion += 1
    await user.save()

    return "password updated, sign in with the new one"
  }
}

module.exports = AuthService
