/* Capture desktop-view screenshots of every BlueShell page.
 *
 * Orchestration lives here on purpose: this script starts the Express API and
 * the Vite dev server as child processes, waits until both answer, drives a
 * headless Chromium at a 1440x900 desktop viewport, saves PNGs into
 * docs/screenshots/desktop/, then shuts the children down again.
 *
 * Run from the repository root:  node scripts/capture-desktop-screens.mjs
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "docs", "screenshots", "desktop");
const API = "http://127.0.0.1:5000";
const WEB = "http://127.0.0.1:5173";

fs.mkdirSync(OUT_DIR, { recursive: true });

/* Admin credentials stay in memory only — parsed from backend/.env, never logged. */
function envVar(name) {
  const file = fs.readFileSync(path.join(ROOT, "backend", ".env"), "utf8");
  const line = file.split(/\r?\n/).find(l => l.startsWith(name + "="));
  return line ? line.slice(name.length + 1).trim() : "";
}

async function waitFor(url, timeoutMs = 120000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch { /* not up yet */ }
    await new Promise(r => setTimeout(r, 1000));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

/* Vite keeps long-lived connections, so networkidle can stall; load is enough
   and we pace the page manually below. */
async function settle(page) {
  await page.waitForTimeout(2200);
  /* Trigger every Reveal-on-scroll section so the full-page capture shows it. */
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.8;
    for (let y = 0; y <= document.body.scrollHeight; y += step) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise(r => setTimeout(r, 140));
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  await page.waitForTimeout(1200);
}

async function main() {
  const api = spawn(process.execPath, ["server.js"], {
    cwd: path.join(ROOT, "backend"),
    stdio: "ignore",
    env: process.env,
  });

  const web = spawn("cmd.exe", ["/c", "npm.cmd", "run", "dev"], {
    cwd: ROOT,
    stdio: "ignore",
    env: process.env,
  });

  const browser = await chromium.launch({ headless: true });
  try {
    await waitFor(`${API}/api/health`);
    await waitFor(`${WEB}/`);
    console.log("servers ready");

    /* Sign in as the seeded admin so /account and /admin render signed-in state. */
    const loginRes = await fetch(`${API}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: envVar("ADMIN_EMAIL"), password: envVar("ADMIN_PASSWORD") }),
    });
    const loginJson = await loginRes.json();
    const payload = loginJson.data || loginJson;
    const token = payload.token || payload.data?.token;
    const user = payload.user || payload.data?.user;
    console.log("admin login:", loginRes.ok && token && user ? "ok" : "FAILED");

    const pages = [
      { route: "/",            name: "home" },
      { route: "/shop",        name: "shop",        vh: 1800, full: false },
      { route: "/deals",       name: "deals",       vh: 1800, full: false },
      { route: "/new-arrivals", name: "new-arrivals", vh: 1800, full: false },
      { route: "/best-sellers", name: "best-sellers", vh: 1800, full: false },
      { route: "/categories",  name: "categories" },
      { route: "/about",       name: "about" },
      { route: "/contact",     name: "contact" },
      { route: "/account",     name: "account", auth: true },
      { route: "/admin",       name: "admin",    auth: true },
    ];

    const only = process.argv[2] ? process.argv[2].split(",") : null;

    for (const spec of pages) {
      if (only && !only.includes(spec.name)) continue;
      const context = await browser.newContext({
        viewport: { width: 1440, height: spec.vh || 900 },
        deviceScaleFactor: 1,
      });
      const page = await context.newPage();
      if (spec.auth && token && user) {
        await page.addInitScript(([t, u]) => {
          localStorage.setItem("blueshell_token", JSON.stringify(t));
          localStorage.setItem("blueshell_user", JSON.stringify(u));
        }, [token, user]);
      }
      await page.goto(`${WEB}${spec.route}`, { waitUntil: "load", timeout: 60000 });
      await settle(page);
      const file = path.join(OUT_DIR, `${spec.name}.png`);
      await page.screenshot({ path: file, fullPage: spec.full !== false });
      console.log("captured", spec.route, "->", path.relative(ROOT, file));
      await page.close();
      await context.close();
    }
  } finally {
    await browser.close().catch(() => {});
    try { process.kill(api.pid); } catch { /* already gone */ }
    spawn("cmd.exe", ["/c", "taskkill", "/PID", String(web.pid), "/T", "/F"], { stdio: "ignore" });
    spawn("cmd.exe", ["/c", "taskkill", "/PID", String(api.pid), "/T", "/F"], { stdio: "ignore" });
  }
}

main()
  .then(() => process.exit(0))
  .catch(err => { console.error(err); process.exit(1); });
