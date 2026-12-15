/* ── BlueShell API client ── */
import { LS } from "./lib";

/* One central place for the API origin.
   - Vercel/production: set VITE_API_URL to the Render backend, e.g.
     https://<your-service>.onrender.com/api  (no trailing slash needed).
   - Local dev / legacy single-origin deploy: leave it unset. A relative /api
     goes through Vite's dev proxy (localhost:5000) or, when the built app is
     served by Express, to the same origin. Never hardcode a host here. */
const configuredBase = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
export const API = configuredBase || "/api";

/** Perform a JSON request against the BlueShell API. Throws on non-2xx. */
export async function request(path, options = {}) {
  const token = options.auth === false ? null : localStorage.getItem(LS.token);
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || "Something went wrong. Please try again.");
  return json?.data ?? json;
}

/** Fetch a product listing — normalises the many shapes the API can return. */
export async function productsFrom(path = "/products/all") {
  const data = await request(path);
  return Array.isArray(data) ? data : data.products || [];
}
