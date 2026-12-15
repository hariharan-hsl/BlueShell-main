const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../app");

test("GET /api/health reports the API is up", async () => {
  const res = await request(app).get("/api/health");
  expect(res.status).toBe(200);
  expect(res.type).toMatch(/json/);
  expect(res.body.success).toBe(true);
  expect(res.body.db).toBe("connected");
});

test("GET /api/health is not healthy while the database is disconnected", async () => {
  /* readyState is a non-configurable getter inherited from Connection.prototype,
     so the backing field it reads is stubbed instead of spying on the property. */
  const conn    = mongoose.connection;
  const previous = conn._readyState;
  conn._readyState = 0;
  try {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(503);
    expect(res.body.success).toBe(false);
    expect(res.body.db).toBe("disconnected");
  } finally {
    conn._readyState = previous;
  }
});

test("unknown /api route returns JSON 404", async () => {
  const res = await request(app).get("/api/nope");
  expect(res.status).toBe(404);
  expect(res.body.success).toBe(false);
  expect(res.body.message).toContain("/api/nope");
});
