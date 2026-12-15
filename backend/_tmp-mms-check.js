/* Temporary diagnostic: start MongoMemoryServer with debug logging. Safe to delete. */
const { MongoMemoryServer } = require("mongodb-memory-server");

(async () => {
  console.log("creating...");
  const started = Date.now();
  const mongod = await MongoMemoryServer.create();
  console.log("created in", Date.now() - started, "ms ->", mongod.getUri());
  await mongod.stop();
  console.log("stopped");
  process.exit(0);
})().catch((e) => {
  console.error("ERR", e && e.message);
  process.exit(1);
});
