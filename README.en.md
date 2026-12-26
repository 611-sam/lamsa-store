# لمسة · Lamsa

A small online store built on the MEAN stack: **M**ongoDB, **E**xpress, **A**ngular 22, **N**ode.
The front end is styled with Bootstrap 5 and hand-written CSS3, everything is TypeScript, and
there is no other framework in the stack.

## What it does

- Browse the collection, search it, filter by category, sort by price or date, page through it.
- Sign up with an emailed confirmation code, sign in, reset a forgotten password.
- Save pieces to a wishlist, read and write reviews with star ratings.
- A real cart and a real checkout: an order is written to the database, stock goes down,
  a coupon can be applied, and the order shows up in "My orders".
- An admin area: revenue and order numbers, a seven day chart, low stock, best sellers,
  product CRUD with image upload, order status changes and coupons.

## Project layout

```
lamsa-store/
  server/     Express API (routes -> controllers -> services -> models)
  client/     Angular 22 application (standalone components, signals)
  scripts/    dev runner that starts both sides
```

## Setup

Requirements: Node 20+, npm, and a MongoDB database (local or Atlas).

1. Install both sides:

   ```bash
   npm run install:all
   ```

2. Create the server environment file:

   ```bash
   cd server
   cp .env.example .env
   ```

   Then fill in `DATABASE_URL`, the Cloudinary keys, `SECRET_KEY` and the mail account.
   `MAIL_MODE=console` prints confirmation codes in the server log instead of sending mail,
   which is handy for a demo.

3. Put some data in the database (an admin account, six demo products and the `WELCOME10` coupon):

   ```bash
   npm run seed
   ```

   The seed prints the admin email and password it created.

4. Run both sides in development:

   ```bash
   npm run dev
   ```

   The API runs on <http://localhost:3000>, the Angular dev server on <http://localhost:4200>
   and proxies `/api` to the API.

### One process in production

```bash
npm run build     # builds the Angular app into client/dist/lamsa
npm start         # Express serves the API and the built app on port 3000
```

## Tests

With the server running:

```bash
npm run smoke
```

It exercises the real HTTP API: signup, login, product listing, search, filtering, reviews,
wishlist, coupon validation, placing an order (and the stock change that follows), admin
product creation with an image upload, the stats endpoint and the permission rules. It cleans
up the data it creates.

## API

| Method | Path | Who |
| --- | --- | --- |
| POST | `/api/auth/signup`, `/api/auth/login`, `/api/auth/confirm-email`, `/api/auth/resend-otp` | anyone |
| POST | `/api/auth/forgot-password`, `/api/auth/reset-password/:token` | anyone |
| GET | `/api/auth/me` | signed in |
| GET | `/api/products` (`search`, `category`, `sort`, `page`, `limit`, `minPrice`, `maxPrice`, `inStock`) | anyone |
| GET | `/api/products/:id`, `/api/products/slug/:slug`, `/api/products/get-states` | anyone |
| POST/PATCH/DELETE | `/api/products` | admin |
| GET/POST | `/api/products/:id/reviews` | anyone / signed in |
| GET/POST/DELETE | `/api/users/me/wishlist` | signed in |
| PATCH | `/api/users/me` | signed in |
| GET | `/api/users` | admin |
| POST | `/api/orders` | signed in |
| GET | `/api/orders/my`, `/api/orders/:id` | owner or admin |
| GET/PATCH | `/api/orders`, `/api/orders/:id/status` | admin |
| POST | `/api/coupons/validate` | signed in |
| CRUD | `/api/coupons` | admin |
| GET | `/api/stats/overview` | admin |

## Notes

- Product images and avatars are uploaded to Cloudinary; the API stores the URL and the public id.
- `.env` is ignored by git. Only `.env.example` belongs in the repository.
- Shipping is free from 2000 EGP, otherwise a flat 60 EGP, both configurable in `.env`.
