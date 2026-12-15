/* ── BlueShell API client ── */
import { LS } from "./lib";

/* One central place for the API origin.
   - Vercel/production: set VITE_API_URL to the Render backend, e.g.
     https://<your-service>.onrender.com/api
   - Local dev / legacy single-origin deploy: leave it unset. A relative /api
     goes through Vite's dev proxy (localhost:5000) or, when the built app is
     served by Express, to the same origin. Never hardcode a host here. */

/* Normalise the configured value so a bare origin still resolves to /api.
   Without this, `https://service.onrender.com` would produce requests to
   `/products/all` (the site's HTML fallback) instead of `/api/products/all`. */
function normalizeApiBase(value) {
  const trimmed = (value || "").trim().replace(/\/+$/, "");
  if (!trimmed) return "/api";
  if (trimmed.startsWith("/")) return trimmed; /* same-origin /api */
  try {
    const url = new URL(trimmed);
    const path = url.pathname.replace(/\/+$/, "");
    if (!path || path === "/") return `${url.origin}/api`;
    return `${url.origin}${path}${url.search}`;
  } catch {
    return `${trimmed}/api`;
  }
}

export const API = normalizeApiBase(import.meta.env.VITE_API_URL);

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
  if (!res.ok) {
    const message = json.message || "Something went wrong. Please try again.";
    const details = Array.isArray(json.errors) ? json.errors.filter(Boolean) : [];
    throw new Error(details.length ? `${message}: ${details.join("; ")}` : message);
  }
  return json?.data ?? json;
}

/** Fetch a product listing — normalises the many shapes the API can return. */
export async function productsFrom(path = "/products/all") {
  const data = await request(path);
  return Array.isArray(data) ? data : data.products || [];
}
