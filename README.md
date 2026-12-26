# لمسة · Lamsa

A MEAN stack storefront built as coursework and portfolio work. It is a working demo shop: real
catalogue, cart, checkout, orders, reviews, coupons and an admin dashboard, running on demo data.
It is not a live business, there is no payment processor (every order is cash on delivery), and the
photos are placeholders rather than product shots of stock the shop owns.

- **Stack:** Angular 22 (standalone components, signals) · Node + Express 5 · MongoDB with Mongoose
- **Styling:** Bootstrap 5 plus hand-written CSS3, no other UI framework
- **Live demo:** https://lamsa-store-production-046d9da4.up.railway.app

## What is in it

Storefront: home, shop with category, price and search filters plus sorting and pagination, product
pages with size/shade options, cart, checkout, order confirmation, my orders, wishlist, profile,
about with FAQs, contact, sign in, sign up with an emailed confirmation code, and a light/dark theme
that is remembered per device.

Admin: dashboard with revenue and order stats, product management, order management with status
changes and deletion, and coupons.

## Run it locally

You need Node 20 or newer and a MongoDB you can reach (a local `mongod` or a free Atlas cluster).

```bash
# 1. install both apps
npm run install:all

# 2. create the server environment file
cp .env.example .env
#    then edit .env and set at least DATABASE_URL and SECRET_KEY

# 3. seed the catalogue and the admin account
npm run seed

# 4. run the API and the Angular dev server together
npm run dev
```

The store is then at http://localhost:4200 and the API at http://localhost:3000 (the dev server
proxies `/api` to it).

To build for production instead:

```bash
npm run build      # installs, then builds the Angular app into client/dist
npm start          # seeds, then starts Express, which serves the built app
```

## Environment variables

Everything the server reads is listed in `.env.example` with a comment. The ones that matter:

| Variable | What it needs |
| --- | --- |
| `DATABASE_URL` | MongoDB connection string, local or Atlas |
| `SECRET_KEY` | Long random string used to sign login tokens |
| `PORT` | Port for Express, 3000 by default |
| `BREVO_API_KEY` | API key for Brevo's HTTPS mail API, the default transport |
| `SMTP_USER` / `SMTP_PASS` | A mailbox that sends codes, used when there is no Brevo key |
| `MAIL_MODE` | `brevo`, `smtp` or `console`; picked automatically when unset |
| `FRONTEND_LINK` | Where the app runs, used inside password reset links |
| `SHIPPING_FLAT` / `FREE_SHIPPING_FROM` | Delivery fee in EGP, and the order total that waives it |
| `CLOUD_NAME` / `API_KEY` / `API_SECRET` | Cloudinary, used to upload product images |

`.env` is git-ignored. Never commit a real password; `.env.example` only ever holds placeholders.

## The admin account

There is one env file, `.env` at the repository root; the server and both npm scripts read it from there.

`npm run seed` creates one admin from `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` in your `.env`.
The defaults are `admin@lamsa.store` / `Lamsa@2026`. Sign in with them, then open **My profile** to
set a new password, and change `SEED_ADMIN_PASSWORD` in `.env` so the seed does not put the old one
back on the next run.

## Seeding the catalogue

```bash
npm run seed
```

The seed script writes the categories, the products with their Arabic copy, EGP prices, options and
stock, and the admin user. Running it again updates the catalogue rather than duplicating it.

## Email confirmation

Signing up sends a six-digit code. The message is written in Arabic and English and names the store.

There are two transports. Brevo's HTTPS API is the default because many hosts, Railway included,
block outbound SMTP; a mailbox over SMTP is the fallback.

**Brevo (recommended, and what the live demo uses)**

1. Create a Brevo account and verify the sender address, which arrives as a code in that inbox.
2. Create an API key under SMTP and API, then put it in `BREVO_API_KEY`.
3. Set `MAIL_MODE=brevo`, or leave `MAIL_MODE` empty and the key alone is enough.

**A mailbox over SMTP**

1. Turn on 2-Step Verification for the sending Google account.
2. Google account → Security → App passwords → create one for "Mail".
3. Put the address in `SMTP_USER` and the 16-character app password in `SMTP_PASS` (spaces are
   stripped, so pasting it as Google shows it is fine).
4. Set `MAIL_MODE=smtp`. The server sends through `smtp.gmail.com:465`.

If a send fails, the server logs the real error from whichever transport was used and the confirmation screen tells the person the
code could not be sent and offers to resend, instead of leaving them waiting for a message that never
arrives. For local work without mail credentials, `MAIL_MODE=console` prints the code in the server
log instead.
