const { MongoClient } = require("mongodb");
const { MongoMemoryServer } = require("mongodb-memory-server");

jest.setTimeout(60000);

test("runtime adapters under jest", async () => {
  const c = new MongoClient("mongodb://127.0.0.1:1/x");
  try {
    const r = await c.options.runtime;
    console.log("runtime resolved:", JSON.stringify(r && Object.keys(r)), "os type:", r && r.os && typeof r.os.type);
  } catch (e) {
    console.log("runtime REJECTED:", e.message);
  }
  // Does providing runtimeAdapters avoid the dynamic import?
  const c2 = new MongoClient("mongodb://127.0.0.1:1/x", { runtimeAdapters: { os: require("os") } });
  const meta = await c2.options.metadata;
  console.log("metadata with runtimeAdapters:", JSON.stringify(meta));
  const mongod = await MongoMemoryServer.create();
  const c3 = new MongoClient(mongod.getUri(), { runtimeAdapters: { os: require("os") } });
  try {
    await c3.connect();
    console.log("connect with runtimeAdapters: OK");
    await c3.close();
  } catch (e) {
    console.log("connect with runtimeAdapters FAIL:", e.message);
  }
  await mongod.stop();
});
