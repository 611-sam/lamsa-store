const nodemailer = require("nodemailer")
const template = require("./emailTemplate")

// Three ways to send, chosen by what the environment has:
//   brevo   - HTTPS API on port 443, works on hosts that block outbound SMTP
//   smtp    - a real mailbox (Gmail app password and friends)
//   console - nothing leaves the server, the code is printed in the log
const HOST = process.env.MAIL_HOST || "smtp.gmail.com"
const PORT = Number(process.env.MAIL_PORT || 465)
const USER = process.env.SMTP_USER || process.env.USER_EMAIL || ""
const PASS = String(process.env.SMTP_PASS || process.env.USER_PASS || "").replace(/\s+/g, "")
const BREVO_KEY = (process.env.BREVO_API_KEY || "").trim()
const SENDER_EMAIL = process.env.MAIL_FROM || USER
const SENDER_NAME = process.env.MAIL_FROM_NAME || "لمسة"

const MODE =
  process.env.MAIL_MODE || (BREVO_KEY ? "brevo" : USER && PASS ? "smtp" : "console")

/** Thrown when a message could not be handed to the mail service. */
class MailError extends Error {
  constructor(message) {
    super(message)
    this.name = "MailError"
  }
}

let transporter = null
const getTransporter = () => {
  if (transporter) return transporter
  transporter = nodemailer.createTransport({
    host: HOST,
    port: PORT,
    secure: PORT === 465,
    auth: { user: USER, pass: PASS },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000
  })
  return transporter
}

const plainText = (code, name) => {
  const isCode = !Number.isNaN(Number(code)) && String(code).trim() !== ""
  return isCode
    ? `${name}, your Lamsa code is ${code}. Enter it on the site within 10 minutes. رمز لمسة الخاص بك هو ${code}`
    : `${name}, open this link to reset your Lamsa password: ${code}`
}

/** Brevo's transactional API. Port 443, so a host that blocks SMTP still sends. */
const sendWithBrevo = async (to, subject, name, code) => {
  if (!BREVO_KEY) throw new MailError("no Brevo API key is configured on the server")
  if (!SENDER_EMAIL) throw new MailError("no sender address is configured, set MAIL_FROM or SMTP_USER")

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": BREVO_KEY,
      "content-type": "application/json",
      accept: "application/json"
    },
    body: JSON.stringify({
      sender: { email: SENDER_EMAIL, name: SENDER_NAME },
      to: [{ email: to }],
      subject,
      htmlContent: template(code, name, subject),
      textContent: plainText(code, name)
    })
  })

  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    const detail = body?.message || body?.error || `HTTP ${response.status}`
    console.error(`[mail] brevo rejected the message to ${to}: ${response.status} ${detail}`)
    throw new MailError(`brevo ${response.status}: ${detail}`)
  }

  console.log(`[mail] sent to ${to} as ${body?.messageId || "?"} via brevo api`)
  return { messageId: body?.messageId, delivered: true }
}

const sendWithSmtp = async (to, subject, name, code) => {
  if (!USER || !PASS) throw new MailError("no mail credentials are configured on the server")
  const info = await getTransporter().sendMail({
    from: `${SENDER_NAME} <${SENDER_EMAIL}>`,
    to,
    subject,
    text: plainText(code, name),
    html: template(code, name, subject)
  })
  console.log(`[mail] sent to ${to} as ${info.messageId} via ${HOST}:${PORT}`)
  return { ...info, delivered: true }
}

/**
 * Send one message. Resolves with the service result, or throws MailError so the
 * caller can tell the person on screen that the code did not go out.
 */
const sendEmail = async (to, subject, name, code) => {
  if (MODE === "console") {
    console.log(`[mail:console] to=${to} subject="${subject}" code=${code}`)
    return { messageId: "console", delivered: false }
  }

  try {
    return MODE === "brevo" ? await sendWithBrevo(to, subject, name, code) : await sendWithSmtp(to, subject, name, code)
  } catch (error) {
    if (error instanceof MailError) throw error
    console.error(`[mail] sending to ${to} failed via ${MODE}: ${error.message}`)
    throw new MailError(error.message)
  }
}

module.exports = sendEmail
module.exports.MailError = MailError
module.exports.MODE = MODE
