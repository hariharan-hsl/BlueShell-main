const config    = require("./config/env");
const connectDB = require("./config/db");
const app       = require("./app");
const { expireUnpaidOrders } = require("./services/orderPayments");
const { bootstrapCatalogIfEmpty } = require("./services/catalogBootstrap");
const { bootstrapAdminIfConfigured } = require("./services/adminBootstrap");

async function start() {
  /* Fail fast on bad configuration and connect before serving database requests. */
  config.validate();
  await connectDB();

  if (process.env.SEED_CATALOG_ON_EMPTY !== "false") {
    await bootstrapCatalogIfEmpty();
  }
  await bootstrapAdminIfConfigured();

  /* Auto-cancel unpaid online orders every minute (never in tests: tests don't load server.js). */
  setInterval(() => {
    expireUnpaidOrders().then((n) => { if (n) console.log(`Expired ${n} unpaid online order(s)`); })
      .catch((err) => console.error("Expiry sweep failed:", err.message));
  }, 60 * 1000).unref();

  app.listen(config.port, () => console.log(`BlueShell server running on port ${config.port}`));
}

start().catch((err) => {
  console.error("Server startup failed:", err.message);
  process.exitCode = 1;
});
