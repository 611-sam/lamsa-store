const yup = require("yup")

const email = yup
  .string()
  .trim()
  .lowercase()
  .required("email is required")
  .email("please enter a valid email")

const password = yup
  .string()
  .required("password is required")
  .min(8, "password must be 8 characters or more")
  .max(72, "password must be under 72 characters")

const signupSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required("name is required")
    .min(3, "name must be 3 characters or more")
    .max(30, "name must be under 30 characters"),
  email,
  password
})

const loginSchema = yup.object({
  email,
  password: yup.string().required("password is required")
})

const emailSchema = yup.object({ email })

const confirmSchema = yup.object({
  email,
  confirmOTP: yup
    .string()
    .trim()
    .required("the confirmation code is required")
    .matches(/^\d{6}$/, "the confirmation code is 6 digits")
})

const passwordSchema = yup.object({ password })

module.exports = { signupSchema, loginSchema, emailSchema, confirmSchema, passwordSchema }
