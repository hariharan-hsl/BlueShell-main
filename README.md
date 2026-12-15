# BlueShell

E-commerce storefront and admin dashboard: Express + MongoDB API (`backend/`) serving a static HTML/JS frontend (`frontend/`).

## Run locally

The React storefront runs in Vite and proxies `/api` to the Express server. In two terminals, start the API and frontend:

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

```bash
npm install
npm run dev
```

The storefront (including account and admin pages) is available at `http://localhost:5173`. Vite proxies `/api` to the Express server on port 5000, so `VITE_API_URL` is not needed locally.

For a local production build, run `npm run build` at the repository root (output: `frontend/dist`).

The API setup details are below.

```bash
cd backend
npm run seed           # WARNING: see below
```

> **WARNING: `npm run seed` DROPS ALL COLLECTIONS** in the database named by `MONGO_URI`, then recreates sample data and the admin user. Never run it against a shared or production database.

## Environment variables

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

Payments flow, webhooks and test-mode setup: [docs/payments.md](docs/payments.md).

## Deploy (frontend → Vercel, backend → Render)

Both apps are deployed from this single repository, but independently. The existing MongoDB Atlas database is untouched — nothing is migrated or reset.

**Build and start commands (both services):**

| Service | Install | Build | Start |
|---|---|---|---|
| Frontend (Vercel) | `npm ci` | `npm run build` (→ `frontend/dist`) | Vercel has **no start command** for static output. `npm start` runs `vite preview` locally to inspect the built bundle. |
| Backend (Render) | `npm ci --omit=dev` | `npm run build` (module-load smoke check) | `node server.js` |

### Frontend on Vercel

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

### Backend on Render

Use `render.yaml` (Blueprint) or configure the existing service manually:

- Root Directory: `backend`
- Build Command: `npm ci --omit=dev && npm run build` — install prod deps, then a no-op build (plain JS needs no compilation; Vercel builds the frontend)
- Start Command: `node server.js`

> ⚠️ Copy the Build Command **exactly** — no leading `:` or other prefix. In a shell, `:` is a no-op, so `: npm ci ... && npm run build` skips the install, leaves `node_modules` empty, and fails with `Cannot find module 'express'`. If you configure the service manually in the Render Dashboard rather than syncing the Blueprint, make sure the field matches the command above.
- Health Check Path: `/api/health` (returns `503` while the database is disconnected)

Private variables, set in the Render Dashboard: `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` and `CORS_ORIGIN`. Set `CORS_ORIGIN` to your Vercel origin(s), e.g. `https://your-app.vercel.app` (comma-separate multiple). Localhost dev origins are allowed automatically. `TRUST_PROXY=1`, `NODE_VERSION=22`, `NODE_ENV=production` and `JWT_EXPIRES_IN=7d` come from the Blueprint.

Auth uses a Bearer token in `localStorage`, not cookies, so there is no cross-site cookie/`credentials` configuration to change.

In MongoDB Atlas, under **Network Access**, allow Render's egress traffic (`0.0.0.0/0` on the free tier, which has no fixed IP). In the Razorpay dashboard, register the webhook at `https://<your-render-service>.onrender.com/api/payments/razorpay/webhook` with the events in [docs/payments.md](docs/payments.md).

The API seeds the sample catalog only if the products collection is completely empty and creates the initial admin only when no admin exists; it never drops or rewrites existing store data. The free service sleeps when idle, so the first request after a while takes 30–50 seconds. Never run `npm run seed` against the production database.

## Test

```bash
cd backend
npm test               # Jest + Supertest against an in-memory MongoDB
```

## API collection

Import `backend/BlueShell.postman_collection.json`. Set `adminEmail` and `adminPassword` in your own Postman environment, run **Login**, and the token is stored in the `token` variable and sent as a Bearer token automatically.

## Security model

- Login returns a JWT; the frontend sends it as `Authorization: Bearer <token>`. The user is reloaded on every request and tokens are revoked on password change.
- Admin endpoints require an admin account; per-user data is scoped to the signed-in user, and guests may only use `guest_*` ids for cart and wishlist.
- Auth endpoints are rate limited per IP (single-instance, in-memory).
- All dynamic HTML goes through `esc()` / `safeUrl()` in `frontend/shared.js`.
- Logout is client-side only, and the token lives in localStorage, so XSS means token theft.

Details and trade-offs: [ADR-0001](docs/adr/0001-auth-bearer-jwt.md). Pre-deploy checks and known issues: [docs/follow-ups.md](docs/follow-ups.md).
