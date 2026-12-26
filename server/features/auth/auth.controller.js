const AuthService = require("./auth.service")

exports.signup = async (req, res) => {
  const { user, mailSent } = await AuthService.signup(req.body)
  res.status(201).json({
    success: true,
    mailSent,
    message: mailSent
      ? "account created, check your email for the confirmation code"
      : "account created, but we could not send the confirmation code",
    data: user
  })
}

exports.resendOTP = async (req, res) => {
  const message = await AuthService.resendOTP(req.body)
  res.status(200).json({ success: true, message })
}

exports.confirmEmail = async (req, res) => {
  const message = await AuthService.confirmEmail(req.body)
  res.status(200).json({ success: true, message })
}

exports.login = async (req, res) => {
  const data = await AuthService.login(req.body)
  res.status(200).json({ success: true, data })
}

exports.getMe = async (req, res) => {
  res.status(200).json({ success: true, data: req.user })
}

exports.forgetPassword = async (req, res) => {
  const message = await AuthService.forgetPassword(req.body)
  res.status(200).json({ success: true, message })
}

exports.resetPassword = async (req, res) => {
  const message = await AuthService.resetPassword(req)
  res.status(200).json({ success: true, message })
}
