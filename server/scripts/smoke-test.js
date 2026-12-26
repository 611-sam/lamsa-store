/**
 * End to end check of the running API. It talks to the server over HTTP the
 * same way the Angular app does, and cleans up everything it creates.
 *
 *   npm start            (in another terminal)
 *   npm run smoke
 */
require("dotenv").config()
const mongoose = require("mongoose")

const BASE = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`
const stamp = Date.now()
const USER = {
  name: `Smoke ${stamp}`.slice(0, 30),
  email: `smoke.${stamp}@example.com`,
  password: "SmokeTest123"
}

const ADMIN = {
  email: process.env.SEED_ADMIN_EMAIL || "admin@lamsa.store",
  password: process.env.SEED_ADMIN_PASSWORD || "Lamsa@2026"
}

const results = []
const record = (name, ok, detail = "") => {
  results.push({ name, ok, detail })
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  — ${detail}` : ""}`)
}

const api = async (path, options = {}) => {
  const headers = { ...(options.headers || {}) }
  if (options.token) headers.Authorization = `Bearer ${options.token}`
  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json"
    options.body = JSON.stringify(options.body)
  }
  const response = await fetch(`${BASE}${path}`, { ...options, headers })
  const text = await response.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch (error) {
    data = { raw: text }
  }
  return { status: response.status, data }
}

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
)

const run = async () => {
  const created = { userId: null, orderId: null, productId: null, reviewId: null }

  // 1. health
  const health = await api("/api/health")
  record("GET /api/health", health.status === 200 && health.data?.status === "ok", health.data?.database)

  // 2. signup
  const signup = await api("/api/auth/signup", { method: "POST", body: USER })
  record("POST /api/auth/signup", signup.status === 201 && !!signup.data?.data?._id, signup.data?.message)
  created.userId = signup.data?.data?._id

  if (!created.userId) throw new Error("signup failed, the rest of the flow needs an account")

  const blocked = await api("/api/auth/login", { method: "POST", body: USER })
  record("login is refused before the email is confirmed", blocked.status === 400 || blocked.status === 403)

  // The confirmation code only exists in an email, so the test marks the account
  // confirmed straight in the database, as a user clicking the link would.
  await mongoose.connect(process.env.DATABASE_URL, { serverSelectionTimeoutMS: 15000 })
  const users = mongoose.connection.collection("users")
  await users.updateOne(
    { _id: new mongoose.Types.ObjectId(created.userId) },
    { $set: { isConfirmed: true }, $unset: { confirmOTP: "", confirmOTPExpired: "" } }
  )

  // 3. login
  const login = await api("/api/auth/login", { method: "POST", body: { email: USER.email, password: USER.password } })
  const token = login.data?.data?.token
  record("POST /api/auth/login", login.status === 200 && !!token, login.data?.data?.user?.email)
  if (!token) throw new Error("login failed")

  const wrongPassword = await api("/api/auth/login", {
    method: "POST",
    body: { email: USER.email, password: "not-the-password" }
  })
  record("a wrong password is rejected", wrongPassword.status === 400)

  const me = await api("/api/auth/me", { token })
  record("GET /api/auth/me", me.status === 200 && me.data?.data?.email === USER.email)

  const anonymous = await api("/api/auth/me")
  record("GET /api/auth/me without a token is 401", anonymous.status === 401)

  // 4. products
  const list = await api("/api/products?limit=5&page=1")
  const products = list.data?.data || []
  record(
    "GET /api/products",
    list.status === 200 && Array.isArray(products) && products.length > 0 && typeof list.data.productsCount === "number",
    `${products.length} of ${list.data?.productsCount} products`
  )
  if (!products.length) throw new Error("the store has no products; run `npm run seed` first")

  const target = products[0]
  const detail = await api(`/api/products/${target._id}`)
  record("GET /api/products/:id", detail.status === 200 && detail.data?.data?.name === target.name)

  const searchWord = String(target.name).split(" ")[0]
  const search = await api(`/api/products?search=${encodeURIComponent(searchWord)}`)
  record(
    "GET /api/products?search=",
    search.status === 200 && (search.data?.data || []).every((item) =>
      `${item.name} ${item.description}`.toLowerCase().includes(searchWord.toLowerCase())
    ),
    `"${searchWord}" -> ${search.data?.results} result(s)`
  )

  const filtered = await api("/api/products?category=makeup&sort=-price")
  const sorted = (filtered.data?.data || []).map((item) => item.price)
  record(
    "category filter and price sort",
    filtered.status === 200 && (filtered.data?.data || []).every((item) => item.category === "makeup") &&
      sorted.every((price, index) => index === 0 || sorted[index - 1] >= price)
  )

  const paged = await api("/api/products?limit=2&page=2")
  record("pagination", paged.status === 200 && (paged.data?.data || []).length <= 2, `page ${paged.data?.page}`)

  const missing = await api("/api/products/64b7f9c2f1a2b3c4d5e6f7a8")
  record("an unknown product is 404", missing.status === 404)

  // 5. reviews
  const review = await api(`/api/products/${target._id}/reviews`, {
    method: "POST",
    token,
    body: { rating: 5, comment: "Exactly as described, and it arrived quickly." }
  })
  record(
    "POST /api/products/:id/reviews",
    review.status === 201 && review.data?.ratingCount >= 1,
    `average ${review.data?.ratingAverage} from ${review.data?.ratingCount}`
  )
  created.reviewId = review.data?.data?._id

  const reviewList = await api(`/api/products/${target._id}/reviews`)
  record("GET /api/products/:id/reviews", reviewList.status === 200 && reviewList.data?.results >= 1)

  const badRating = await api(`/api/products/${target._id}/reviews`, {
    method: "POST",
    token,
    body: { rating: 9, comment: "too many stars" }
  })
  record("a rating outside 1..5 is rejected", badRating.status === 400)

  // 6. wishlist
  const added = await api(`/api/users/me/wishlist/${target._id}`, { method: "POST", token })
  record("POST /api/users/me/wishlist/:id", added.status === 200 && added.data?.results === 1)
  const wishlist = await api("/api/users/me/wishlist", { token })
  record("GET /api/users/me/wishlist", wishlist.status === 200 && wishlist.data?.results === 1)
  const removed = await api(`/api/users/me/wishlist/${target._id}`, { method: "DELETE", token })
  record("DELETE /api/users/me/wishlist/:id", removed.status === 200 && removed.data?.results === 0)

  // 7. coupon
  const coupon = await api("/api/coupons/validate", {
    method: "POST",
    token,
    body: { code: "WELCOME10", subtotal: 2000 }
  })
  record("POST /api/coupons/validate", coupon.status === 200 && coupon.data?.data?.discount === 200, `discount ${coupon.data?.data?.discount}`)

  const badCoupon = await api("/api/coupons/validate", {
    method: "POST",
    token,
    body: { code: "NOT-A-CODE", subtotal: 2000 }
  })
  record("an unknown coupon is rejected", badCoupon.status === 400)

  // 8. order
  const stockBefore = detail.data?.data?.stock ?? 0
  const quantity = Math.min(2, Math.max(stockBefore, 1))
  const order = await api("/api/orders", {
    method: "POST",
    token,
    body: {
      items: [{ product: target._id, quantity }],
      couponCode: "WELCOME10",
      shippingAddress: {
        fullName: "Smoke Tester",
        phone: "+201000000000",
        city: "Cairo",
        street: "12 Test Street",
        notes: "leave at the door"
      }
    }
  })
  const orderBody = order.data?.data
  const expectedItems = target.price * quantity
  const expectedShipping = expectedItems >= 2000 ? 0 : 60
  const expectedDiscount = Math.round(expectedItems * 0.1)
  record(
    "POST /api/orders",
    order.status === 201 &&
      orderBody?.orderNumber?.startsWith("LM-") &&
      orderBody?.itemsTotal === expectedItems &&
      orderBody?.shipping === expectedShipping &&
      orderBody?.discount === expectedDiscount &&
      orderBody?.total === expectedItems + expectedShipping - expectedDiscount,
    `${orderBody?.orderNumber} total ${orderBody?.total}`
  )
  created.orderId = orderBody?._id

  const afterOrder = await api(`/api/products/${target._id}`)
  record(
    "stock went down by the ordered quantity",
    afterOrder.data?.data?.stock === stockBefore - quantity,
    `${stockBefore} -> ${afterOrder.data?.data?.stock}`
  )

  const myOrders = await api("/api/orders/my", { token })
  record("GET /api/orders/my", myOrders.status === 200 && myOrders.data?.results >= 1)

  const tooMany = await api("/api/orders", {
    method: "POST",
    token,
    body: {
      items: [{ product: target._id, quantity: 999 }],
      shippingAddress: { fullName: "A", phone: "0100000000", city: "Cairo", street: "Street 1" }
    }
  })
  record("an order larger than the stock is refused", tooMany.status === 400)

  const noAddress = await api("/api/orders", { method: "POST", token, body: { items: [{ product: target._id, quantity: 1 }] } })
  record("an order without an address is refused", noAddress.status === 400)

  // 9. admin rules
  const forbidden = await api("/api/products", { method: "POST", token, body: new FormData() })
  record("a normal account cannot create products", forbidden.status === 403)

  const userList = await api("/api/users", { token })
  record("a normal account cannot list users", userList.status === 403)

  const adminLogin = await api("/api/auth/login", { method: "POST", body: ADMIN })
  const adminToken = adminLogin.data?.data?.token
  record("admin login", adminLogin.status === 200 && !!adminToken, adminLogin.data?.data?.user?.role)

  if (adminToken) {
    const form = new FormData()
    form.append("name", `Smoke Lamp ${stamp}`.slice(0, 60))
    form.append("price", "750")
    form.append("stock", "3")
    form.append("category", "electronics")
    form.append("description", "A test product created by the smoke test, deleted again at the end.")
    form.append("tags", "test, lamp")
    form.append("image", new Blob([png], { type: "image/png" }), "lamp.png")

    const createdProduct = await api("/api/products", { method: "POST", token: adminToken, body: form })
    const newProduct = createdProduct.data?.data
    record(
      "POST /api/products with an image upload",
      createdProduct.status === 201 && !!newProduct?.image?.url && newProduct?.stock === 3,
      newProduct?.image?.url?.slice(0, 48)
    )
    created.productId = newProduct?._id

    if (newProduct?._id) {
      const patchForm = new FormData()
      patchForm.append("price", "800")
      const patched = await api(`/api/products/${newProduct._id}`, { method: "PATCH", token: adminToken, body: patchForm })
      record("PATCH /api/products/:id", patched.status === 200 && patched.data?.data?.price === 800)

      const states = await api("/api/products/get-states")
      record("GET /api/products/get-states", states.status === 200 && (states.data?.data || []).length > 0)

      const stats = await api("/api/stats/overview", { token: adminToken })
      record(
        "GET /api/stats/overview",
        stats.status === 200 && typeof stats.data?.data?.revenue === "number" && stats.data.data.orders >= 1,
        `revenue ${stats.data?.data?.revenue}, orders ${stats.data?.data?.orders}`
      )

      const statsForbidden = await api("/api/stats/overview", { token })
      record("a normal account cannot read the stats", statsForbidden.status === 403)
    }

    if (created.orderId) {
      const shipped = await api(`/api/orders/${created.orderId}/status`, {
        method: "PATCH",
        token: adminToken,
        body: { status: "shipped" }
      })
      record("PATCH /api/orders/:id/status", shipped.status === 200 && shipped.data?.data?.status === "shipped")

      const allOrders = await api("/api/orders", { token: adminToken })
      record("GET /api/orders (admin)", allOrders.status === 200 && allOrders.data?.results >= 1)
    }

    if (created.productId) {
      const deleted = await api(`/api/products/${created.productId}`, { method: "DELETE", token: adminToken })
      record("DELETE /api/products/:id", deleted.status === 204)
    }
  }

  // 10. cleanup
  const orders = mongoose.connection.collection("orders")
  const reviews = mongoose.connection.collection("reviews")
  if (created.orderId) await orders.deleteOne({ _id: new mongoose.Types.ObjectId(created.orderId) })
  if (created.reviewId) await reviews.deleteOne({ _id: new mongoose.Types.ObjectId(created.reviewId) })
  await users.deleteOne({ _id: new mongoose.Types.ObjectId(created.userId) })

  const productAfterCleanup = await api(`/api/products/${target._id}`)
  if (productAfterCleanup.data?.data) {
    await mongoose.connection.collection("products").updateOne(
      { _id: new mongoose.Types.ObjectId(target._id) },
      { $inc: { stock: quantity, sold: -quantity } }
    )
  }
  const products2 = mongoose.connection.collection("products")
  await products2.updateOne(
    { _id: new mongoose.Types.ObjectId(target._id) },
    { $set: { ratingAverage: 0, ratingCount: 0 } }
  )

  await mongoose.disconnect()

  const failed = results.filter((item) => !item.ok)
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
  if (failed.length) {
    console.log("failed checks:")
    failed.forEach((item) => console.log(` - ${item.name}`))
    process.exit(1)
  }
}

run().catch(async (error) => {
  console.error("\nthe smoke test stopped:", error.message)
  await mongoose.disconnect().catch(() => {})
  process.exit(1)
})
