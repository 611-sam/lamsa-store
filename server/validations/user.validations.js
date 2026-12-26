const yup = require("yup")

const updateMeSchema = yup.object({
  name: yup.string().trim().min(3, "name must be 3 characters or more").max(30).optional(),
  phone: yup
    .string()
    .trim()
    .max(24)
    .matches(/^[0-9+\-\s()]*$/, "please enter a valid phone number")
    .optional(),
  theme: yup.string().oneOf(["dark", "light"]).optional(),
  address: yup
    .object({
      fullName: yup.string().trim().max(60).optional(),
      phone: yup.string().trim().max(24).optional(),
      city: yup.string().trim().max(60).optional(),
      street: yup.string().trim().max(160).optional(),
      notes: yup.string().trim().max(240).optional()
    })
    .optional()
})

module.exports = { updateMeSchema }
