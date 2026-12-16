<div align="center">

<img src="docs/assets/logo-full.svg" alt="BlueShell logo" width="360" />

# 🐚 BlueShell — Modern E-Commerce Platform

**A full-stack online store with a React storefront, an Express + MongoDB API, Razorpay payments and a built-in admin dashboard.**

[🛍️ Storefront](#-what-is-blueshell) ·
[📸 Screenshots](#-screenshots) ·
[⚙️ Setup](#-run-it-locally) ·
[🏗️ Architecture](#-architecture) ·
[💳 Payments](#-online-payment-flow) ·
[🚀 Deploy](#-deploy-frontend--vercel-backend--render) ·
[🧪 Tests](#-test)

![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-7-f44250?logo=reactrouter&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose-9-880000?logo=mongoose&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A518-339933?logo=nodedotjs&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-000000?logo=jsonwebtokens&logoColor=white)
![Razorpay](https://img.shields.io/badge/Payments-Razorpay-0C2455?logo=razorpay&logoColor=white)
![Vercel](https://img.shields.io/badge/Frontend-Vercel-000000?logo=vercel&logoColor=white)
![Render](https://img.shields.io/badge/Backend-Render-46E3B7?logo=render&logoColor=black)
![Jest](https://img.shields.io/badge/Tests-Jest-C21325?logo=jest&logoColor=white)
![Postman](https://img.shields.io/badge/API-Postman-FF6C37?logo=postman&logoColor=white)

</div>

---

## 📑 Table of Contents

| # | Section | What you'll find |
|---|---------|------------------|
| 1 | [About](#-what-is-blueshell) | What the project is and who it's for |
| 2 | [Feature tour](#-feature-tour) | Storefront, account, admin, payments |
| 3 | [Screenshots](#-screenshots) | Hero banners, products, mobile UI, team |
| 4 | [Architecture](#-architecture) | How the frontend, API, DB and Razorpay connect |
| 5 | [Customer workflow](#-customer-shopping-workflow) | The shopping journey end to end |
| 6 | [Payment flow](#-online-payment-flow) | Razorpay checkout, webhooks, expiry sweep |
| 7 | [Project structure](#-project-structure) | Folder map of the repository |
| 8 | [Run locally](#-run-it-locally) | Install, configure, start |
| 9 | [Environment variables](#-environment-variables) | Every knob, in one table |
| 10 | [Deploy](#-deploy-frontend--vercel-backend--render) | Vercel + Render, from one repo |
| 11 | [API reference](#-api-overview) | Endpoint groups and auth levels |
| 12 | [Tests & Postman](#-test) | Jest suite and the API collection |
| 13 | [Security model](#-security-model) | Auth, XSS, rate limits, trade-offs |
| 14 | [Team & docs](#-team) | People and further reading |

---

## 🐚 What is BlueShell?

BlueShell is a complete e-commerce platform in a single repository:

- **A customer storefront** — animated hero banners, category pages, search and filters, product quick view, cart, wishlist, checkout and order history.
- **An account area** — profile, address book, password change and order tracking.
- **An admin dashboard** — manage products, categories, banners, customers, orders and payments without touching the database.
- **A payments pipeline** — Cash on Delivery plus Razorpay online payments with signed webhooks, expiry sweeps and automatic refunds for late or duplicate payments.

The frontend is a **React 19 + Vite SPA** served statically by **Vercel**. The backend is an **Express REST API** running on **Render**, backed by **MongoDB Atlas**. The two talk over `/api` with Bearer-token authentication.

---

## ✨ Feature Tour

### 🛍️ Storefront (customer-facing)

| Feature | Details |
|---|---|
| 🏠 Animated home page | Hero slider of promo banners, product rails (new arrivals, best sellers, deals), promo tiles and brand story sections |
| 🔎 Shop with filters | Category, price range, rating, search and sort — with a dedicated mobile filter sheet |
| 🗂️ Category pages | Browsable per-category catalog from `/categories` |
| 👀 Quick view | Product detail modal without leaving the grid |
| 🛒 Cart & wishlist | Server-side per user; guests get `guest_*` carts and wishlists that keep working before sign-in |
| 💳 Checkout | Shipping address + Cash on Delivery or Razorpay online payment |
| 📦 Order tracking | Status timeline and a **Pay now** retry for pending online orders |

### 👤 Account area

- Sign up / log in with JWT; password change revokes old tokens and returns a fresh one.
- Editable profile (name, phone, address) with server-side validation.
- Full order history with per-order status and payment state.

### 🛠️ Admin dashboard (`/admin`)

- **Products** — create, edit, stock, pricing and imagery.
- **Categories & banners** — control storefront navigation and hero slides, including ordering and enable/disable.
- **Orders** — status transitions with business rules (an unpaid online order can only be cancelled; Razorpay success states come only from Razorpay).
- **Customers & payments** — lookup users, inspect payments and record refunds.
- **Settings** — store-wide configuration.

---

## 📸 Screenshots

### Hero banners used on the home page

<p align="center">
  <img src="frontend/public/banners/fashion-sale.png" alt="Fashion mega sale banner" width="45%" />&nbsp;&nbsp;
  <img src="frontend/public/banners/appliances-sale.png" alt="Home appliances sale banner" width="45%" />
</p>
<p align="center">
  <img src="frontend/public/banners/toys-sale.png" alt="Toy sale banner" width="45%" />&nbsp;&nbsp;
  <img src="frontend/public/banners/gym-fitness.png" alt="Gym and fitness banner" width="45%" />
</p>
<p align="center">
  <img src="frontend/public/banners/books-sale.png" alt="Book sale banner" width="45%" />&nbsp;&nbsp;
  <img src="frontend/public/banners/new-arrivals.png" alt="New arrivals promo strip" width="45%" />
</p>

### Sample catalog imagery

<p align="center">
  <img src="frontend/public/products/classic-teddy.png" alt="Classic teddy product" width="15%" />&nbsp;
  <img src="frontend/public/products/panda-plush.png" alt="Panda plush product" width="15%" />&nbsp;
  <img src="frontend/public/products/rainbow-bear.png" alt="Rainbow bear product" width="15%" />&nbsp;
  <img src="frontend/public/products/tiger-plush.png" alt="Tiger plush product" width="15%" />&nbsp;
  <img src="frontend/public/products/rainbow-cat.png" alt="Rainbow cat product" width="15%" />&nbsp;
  <img src="frontend/public/products/grey-elephant.png" alt="Grey elephant product" width="15%" />
</p>

### Mobile shop UI — filter sheet

<p align="center">
  <img src="docs/screenshots/mobile-filter-sheet-fixed.png" alt="Mobile filter sheet (final)" width="30%" hspace="8"/>&nbsp;
  <img src="docs/screenshots/mobile-filter-sheet-2.png" alt="Mobile filter sheet (open state)" width="30%" hspace="8"/>
</p>

### Seasonal promo assets

<p align="center">
  <img src="frontend/public/banners/season-sale.png" alt="Season sale banner" width="45%" />&nbsp;&nbsp;
  <img src="frontend/public/banners/mega-toy-sale.png" alt="Mega toy sale banner" width="45%" />
</p>

---

## 🏗️ Architecture

<p align="center">
  <img src="docs/assets/architecture.svg" alt="BlueShell system architecture" width="90%" />
</p>

### How the pieces talk

1. **Browser → Vercel.** The customer loads the React SPA from Vercel's CDN. SPA rewrites send every path to `/index.html`, so deep links like `/account` and `/admin` work on refresh.
2. **Browser → Render.** Every data call goes to `https://<render-service>.onrender.com/api/*` with `Authorization: Bearer <token>` once the customer is signed in.
3. **Render → MongoDB Atlas.** Mongoose models (`Product`, `Category`, `Banner`, `User`, `Cart`, `Wishlist`, `Order`, `Payment`, `WebhookEvent`, `Settings`, `Contact`) persist everything.
4. **Razorpay → Render.** Signed webhooks (`payment.captured`, `order.paid`, `payment.failed`) confirm payments; the browser callback verifies them independently, and either path may arrive first.
5. **Fallback serving.** The Express app can also serve the built frontend itself, which keeps the legacy single-origin deployment working.

### Tech stack

| Layer | Technology | Why |
|---|---|---|
| UI | React 19, React Router 7, Vite 8 | Fast SPA with route-level code splitting and a branded page loader |
| Styling | Custom CSS (no UI framework) | Lightweight, brand-tailored animations and themes |
| API | Node.js + Express 4 | REST endpoints, JSON body limits, CORS allowlist |
| Data | MongoDB Atlas + Mongoose 9 | Document models with atomic conditional updates for payments |
| Auth | JWT (Bearer) + bcryptjs | Stateless tokens, revoked on password change |
| Payments | Razorpay SDK + webhooks | Amounts come from the DB, never the client |
| Tests | Jest + Supertest + mongodb-memory-server | Real route tests against an in-memory DB |
| Hosting | Vercel (static) + Render (API) | Independent deploys from one repo |

---

## 🧭 Customer Shopping Workflow

<p align="center">
  <img src="docs/assets/workflow-customer.svg" alt="Customer shopping workflow" width="95%" />
</p>

The same journey rendered as a flowchart:

```mermaid
flowchart LR
  A[Browse catalog] --> B{Signed in?}
  B -- Guest --> C[Cart / wishlist under guest id]
  B -- Customer --> D[Cart / wishlist on the account]
  C --> E[Sign in or register]
  E --> D
  D --> F[Checkout: address + payment method]
  F --> G{Payment}
  G -- Cash on Delivery --> H[Order Confirmed]
  G -- Razorpay online --> I[Checkout.js]
  I --> J[Verify signature + amount]
  J --> H
  H --> K[Track order in Account]
```

---

## 💳 Online Payment Flow

<p align="center">
  <img src="docs/assets/payment-flow.svg" alt="Razorpay payment flow" width="95%" />
</p>

### Step by step

1. **Create the order.** `POST /api/orders` with `paymentMethod: "Online"` creates an Order with `paymentStatus: "Pending"` and a 30-minute `paymentExpiresAt`, then clears the cart.
2. **Open Checkout.** The browser asks `POST /api/payments/razorpay/order` for a Razorpay order whose amount (in paise) is read from the database, never from the client, and opens Checkout.js.
3. **Verify.** On success the browser posts the handler response to `POST /api/payments/razorpay/verify`. The server checks the HMAC signature, fetches the payment from Razorpay, validates amount/currency/status, and marks the order paid with an atomic conditional update — `200` confirmed, `202` capture still pending, `409` the order window already closed.
4. **Webhook.** `POST /api/payments/razorpay/webhook` validates `X-Razorpay-Signature` on the raw body, deduplicates on `x-razorpay-event-id` via the `WebhookEvent` collection (30-day retention), and runs the same `markPaid` logic — so webhook and browser callback can arrive in either order.
5. **Expiry sweep.** Every 60 seconds, pending online orders past their window (plus a 5-minute grace) are checked against Razorpay for captured payments; otherwise the order is cancelled and items return to the cart.
6. **Late payments.** Payments arriving after cancellation, or duplicates for a paid order, are refunded automatically and recorded in `Payment.refunds[]`, with a claim guard so a payment is never refunded twice.

Full configuration, test credentials and go-live checklist: **[docs/payments.md](docs/payments.md)**.

---

## 🗂️ Project Structure

```
BlueShell/
├─ frontend/                  # React 19 storefront + admin SPA
│  ├─ public/
│  │  ├─ banners/             # hero & promo banner images
│  │  ├─ images/team/         # team photos
│  │  └─ products/            # local product imagery
│  ├─ src/
│  │  ├─ components/          # Header, Footer, HeroSlider, ProductCard, QuickView, ...
│  │  ├─ pages/               # Home, Shop, Categories, About, Contact, Account, Admin
│  │  ├─ styles/              # brand CSS
│  │  ├─ api.js               # fetch helpers to /api
│  │  ├─ store.jsx            # global store (auth, cart, wishlist, toasts)
│  │  └─ lib.js               # helpers, escaping, team data
│  └─ index.html
├─ backend/                   # Express REST API
│  ├─ config/                 # env, db connection, payments config
│  ├─ middleware/             # auth (JWT), owner checks, rate limiting
│  ├─ models/                 # Mongoose schemas
│  ├─ routes/                 # products, auth, orders, cart, wishlist, payments, admin, ...
│  ├─ services/               # Razorpay adapter, sweeps
│  ├─ tests/                  # Jest + Supertest suites (in-memory MongoDB)
│  ├─ utils/
│  ├─ seed.js                 # destructive local reseeder — see warning
│  ├─ app.js                  # Express app wiring
│  └─ server.js               # listener
├─ docs/                      # payments guide, ADRs, plans, screenshots, assets
├─ docs/assets/               # logos and workflow diagrams used in this README
├─ docs/screenshots/          # captured UI screenshots
├─ render.yaml                # Render Blueprint for the API
├─ vercel.json                # Vercel build + SPA rewrite config
└─ vite.config.mjs            # dev proxy /api → :5000
```

---

## ⚙️ Run it Locally

The React storefront runs in Vite and proxies `/api` to the Express server. Use two terminals.

### 1️⃣ Start the API (terminal 1)

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### 2️⃣ Start the storefront (terminal 2)

```bash
npm install
npm run dev
```

The storefront — including account and admin pages — is then available at `http://localhost:5173`. Vite proxies `/api` to the Express server on port 5000, so `VITE_API_URL` is not needed locally.

### 🖥️ Production build locally

```bash
npm run build     # output: frontend/dist
npm start        # vite preview to inspect the built bundle
```

### 🌱 Seed sample data (optional)

```bash
cd backend
npm run seed
```

> ⚠️ **WARNING: `npm run seed` DROPS ALL COLLECTIONS** in the database named by `MONGO_URI`, then recreates sample data and the admin user. **Never run it against a shared or production database.**

> 💡 In normal operation you never need seeding: the API seeds the sample catalog only if the products collection is completely empty, and creates the initial admin only when no admin exists. Existing store data is never dropped or rewritten.

---

## 🔐 Environment Variables

Set in `backend/.env` (never commit it). See `backend/.env.example`.

| Variable | Description |
|---|---|
| `PORT` | API port (default 5000). |
| `MONGO_URI` | MongoDB connection string. Required. |
| `JWT_SECRET` | Token signing secret: at least 32 random characters. Required. Generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. |
| `JWT_EXPIRES_IN` | Token lifetime: seconds or a timespan like `7d` (default `7d`). |
| `TRUST_PROXY` | Number of reverse-proxy hops to trust for client IPs. `0` when not behind a proxy. Must match your hosting setup, since rate limiting keys on the client IP. |
| `CORS_ORIGIN` | Comma-separated origins allowed to call the API from a browser (the Vercel domain). Empty keeps the legacy allow-all behaviour; localhost dev origins are always allowed. |
| `ADMIN_EMAIL` | Email of the admin account created by `npm run seed`. |
| `ADMIN_PASSWORD` | Password of that admin account. Use a strong, unique value. |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Razorpay API keys (`rzp_test_…` or `rzp_live_…`). Set both or neither; when empty, only Cash on Delivery is offered. |
| `RAZORPAY_WEBHOOK_SECRET` | Secret you set on the Razorpay webhook. Webhooks are rejected while it is empty. |

Payments flow, webhooks and test-mode setup: **[docs/payments.md](docs/payments.md)**.

---

## 🚀 Deploy (Frontend → Vercel, Backend → Render)

Both apps are deployed from this single repository, but independently. The existing MongoDB Atlas database is untouched — nothing is migrated or reset.

<p align="center">
  <img src="docs/assets/dev-deploy.svg" alt="Local development and deployment workflow" width="95%" />
</p>

### Build and start commands (both services)

| Service | Install | Build | Start |
|---|---|---|---|
| Frontend (Vercel) | `npm ci` | `npm run build` (→ `frontend/dist`) | Vercel has **no start command** for static output. `npm start` runs `vite preview` locally to inspect the built bundle. |
| Backend (Render) | `npm ci --omit=dev` | `npm run build` (module-load smoke check) | `node server.js` |

### ▲ Frontend on Vercel

Import the repo with **Root Directory: `.`** (the repository root — the frontend `package.json`, `vite.config.mjs` and `vercel.json` all live there). `vercel.json` supplies:

- Install Command: `npm ci`
- Build Command: `npm run build`
- Output Directory: `frontend/dist`
- SPA rewrites: every path → `/index.html`, so refresh/direct navigation to `/account`, `/admin`, `/shop`, etc. works.

Set this public variable in **Project Settings → Environment Variables** (Production **and** Preview):

| Variable | Value |
|---|---|
| `VITE_API_URL` | `https://<your-render-service>.onrender.com/api` (no trailing slash) |

`VITE_` variables are bundled into client JavaScript — never put a secret in one. See `frontend/.env.example`.

### ⚙️ Backend on Render

Use `render.yaml` (Blueprint) or configure the existing service manually:

- Root Directory: `backend`
- Build Command: `npm ci --omit=dev && npm run build` — install prod deps, then a no-op build (plain JS needs no compilation; Vercel builds the frontend)
- Start Command: `node server.js`

> ⚠️ Copy the Build Command **exactly** — no leading `:` or other prefix. In a shell, `:` is a no-op, so `: npm ci ... && npm run build` skips the install, leaves `node_modules` empty, and fails with `Cannot find module 'express'`. If you configure the service manually in the Render Dashboard rather than syncing the Blueprint, make sure the field matches the command above.
- Health Check Path: `/api/health` (returns `503` while the database is disconnected)

Private variables, set in the Render Dashboard: `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` and `CORS_ORIGIN`. Set `CORS_ORIGIN` to your Vercel origin(s), e.g. `https://your-app.vercel.app` (comma-separate multiple). Localhost dev origins are allowed automatically. `TRUST_PROXY=1`, `NODE_VERSION=22`, `NODE_ENV=production` and `JWT_EXPIRES_IN=7d` come from the Blueprint.

Auth uses a Bearer token in `localStorage`, not cookies, so there is no cross-site cookie/`credentials` configuration to change.

### 🔌 External services checklist

- **MongoDB Atlas** — under *Network Access*, allow Render's egress traffic (`0.0.0.0/0` on the free tier, which has no fixed IP).
- **Razorpay** — in the dashboard, register the webhook at `https://<your-render-service>.onrender.com/api/payments/razorpay/webhook` with the events listed in [docs/payments.md](docs/payments.md).
- **Free-tier wake-up** — the free Render service sleeps when idle, so the first request after a while takes 30–50 seconds.
- **Never run `npm run seed` against the production database.**

---

## 🔌 API Overview

All endpoints are prefixed with `/api`. Success responses use `{ success, message, data }`.

| Group | Endpoints | Auth |
|---|---|---|
| **Products** | list/filter, search, featured rails, single product | public |
| **Categories** | active list (storefront), full list incl. disabled, create/update | public / admin |
| **Banners** | active hero banners sorted by display order, create/update | public / admin |
| **Auth** | register, login, profile GET/PUT, logout | public → token; profile changes rate-limited |
| **Cart** | get, add, update quantity, remove — user or `guest_*` id | optional |
| **Wishlist** | toggle and list, same guest support as cart | optional |
| **Orders** | place order, my orders, single order (owner or admin), all orders, status update | token / admin |
| **Payments (Razorpay)** | create order, verify, webhook | token / signed webhook |
| **Contact** | contact-form submissions | public |
| **Customers** | admin customer lookup | admin |
| **Admin** | dashboard aggregation endpoints | admin |
| **Health** | `GET /api/health` — readiness probe | public |

Import `backend/BlueShell.postman_collection.json` for the fully detailed, runnable collection.

---

## 🧪 Test

```bash
cd backend
npm test               # Jest + Supertest against an in-memory MongoDB
```

The suite never calls Razorpay: `backend/tests/fakeRazorpay.js` replaces the client, and the adapter refuses to build a real client when `NODE_ENV=test`. Use `npm run test:watch` while iterating.

### 📮 Postman collection

Import `backend/BlueShell.postman_collection.json`. Set `adminEmail` and `adminPassword` in your own Postman environment, run **Login**, and the token is stored in the `token` variable and sent as a Bearer token automatically.

---

## 🛡️ Security Model

- 🔑 Login returns a JWT; the frontend sends it as `Authorization: Bearer <token>`. The user is reloaded on every request and tokens are revoked on password change.
- 🧑‍💼 Admin endpoints require an admin account; per-user data is scoped to the signed-in user, and guests may only use `guest_*` ids for cart and wishlist.
- 🚦 Auth endpoints are rate limited per IP (single-instance, in-memory).
- 🧼 All dynamic HTML goes through `esc()` / `safeUrl()` in the frontend helpers.
- ⚠️ Logout is client-side only, and the token lives in localStorage, so XSS means token theft.

Details and trade-offs: **[ADR-0001](docs/adr/0001-auth-bearer-jwt.md)** · Pre-deploy checks and known issues: **[docs/follow-ups.md](docs/follow-ups.md)**.

---

## 👥 Team

<p align="center">
  <img src="frontend/public/images/team/hariharan.png" alt="Hariharan" width="140" />&nbsp;&nbsp;
  <img src="frontend/public/images/team/kaviarasu.png" alt="Kaviarasu" width="140" />&nbsp;&nbsp;
  <img src="frontend/public/images/team/danush.png" alt="Danush Kumar" width="140" />&nbsp;&nbsp;
  <img src="frontend/public/images/team/dhanush.png" alt="Dhanush" width="140" />
</p>

| Member | Role |
|---|---|
| Hariharan | Founder & Engineering |
| Kaviarasu | Design Lead |
| Danush Kumar | Growth & Partnerships |
| Dhanush | Customer Experience |

---

## 📚 Further Reading

| Document | Contents |
|---|---|
| [docs/payments.md](docs/payments.md) | Razorpay configuration, flows, test credentials, go-live checklist |
| [docs/adr/0001-auth-bearer-jwt.md](docs/adr/0001-auth-bearer-jwt.md) | Why Bearer JWT in localStorage, and the trade-offs |
| [docs/follow-ups.md](docs/follow-ups.md) | Pre-deploy checks and known issues |
| `backend/BlueShell.postman_collection.json` | Runnable API collection |

---

<div align="center">

<img src="docs/assets/logo.svg" alt="BlueShell mark" width="72" />

**BlueShell** — everyday shopping, from the first click to the doorstep.

</div>
