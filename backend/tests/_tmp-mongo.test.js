const { MongoClient } = require("mongodb");

jest.setTimeout(60000);

test("raw MongoClient handshake under jest", async () => {
  const { MongoMemoryServer } = require("mongodb-memory-server");
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  console.log("uri:", uri);
  const client = new MongoClient(uri, { appName: "jest-probe" });
  try {
    await client.connect();
    console.log("raw client CONNECTED");
    await client.close();
  } catch (e) {
    console.log("raw client FAIL:", e.message);
  }
  await mongod.stop();
});
