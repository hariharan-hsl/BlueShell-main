const request = require("supertest");
const app = require("../app");

/* CORS_ORIGIN is read on every request, so tests can change it safely. */
const saved = process.env.CORS_ORIGIN;
afterEach(() => {
  if (saved === undefined) delete process.env.CORS_ORIGIN;
  else process.env.CORS_ORIGIN = saved;
});

test("a configured production origin receives CORS headers", async () => {
  process.env.CORS_ORIGIN = "https://store.example.com";
  const res = await request(app).get("/api/health").set("Origin", "https://store.example.com");
  expect(res.status).toBe(200);
  expect(res.headers["access-control-allow-origin"]).toBe("https://store.example.com");
});

test("an origin outside the allowlist is blocked", async () => {
  process.env.CORS_ORIGIN = "https://store.example.com";
  const res = await request(app).get("/api/health").set("Origin", "https://evil.example.com");
  expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  expect(res.status).toBeGreaterThanOrEqual(400);
});

test("localhost dev origins remain allowed with a strict allowlist", async () => {
  process.env.CORS_ORIGIN = "https://store.example.com";
  const res = await request(app).get("/api/health").set("Origin", "http://localhost:5173");
  expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
});

test("preflight permits JSON + Authorization and never uses credentials", async () => {
  process.env.CORS_ORIGIN = "https://store.example.com";
  const res = await request(app)
    .options("/api/auth/login")
    .set("Origin", "https://store.example.com")
    .set("Access-Control-Request-Method", "POST")
    .set("Access-Control-Request-Headers", "content-type,authorization");
  expect(res.status).toBe(204);
  expect(res.headers["access-control-allow-methods"]).toContain("POST");
  expect(res.headers["access-control-allow-headers"]).toMatch(/authorization/i);
  expect(res.headers["access-control-allow-credentials"]).toBeUndefined();
});

test("an unset CORS_ORIGIN keeps the legacy allow-all behaviour", async () => {
  delete process.env.CORS_ORIGIN;
  const res = await request(app).get("/api/health").set("Origin", "https://anything.example.com");
  expect(res.headers["access-control-allow-origin"]).toBe("https://anything.example.com");
});
