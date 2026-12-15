const os = require("os");
const { MongoClient } = require("mongodb");
const { MongoMemoryServer } = require("mongodb-memory-server");

jest.setTimeout(60000);

test("metadata internals under jest", async () => {
  const cm = require("mongodb/lib/cmap/handshake/client_metadata");
  const direct = await cm.makeClientMetadata([], { appName: "", runtime: Promise.resolve({ os }) });
  console.log("direct makeClientMetadata:", JSON.stringify(direct));

  const mongod = await MongoMemoryServer.create();
  const client = new MongoClient(mongod.getUri());
  console.log("driverInfoList:", JSON.stringify(client.driverInfoList));
  console.log("options.os present:", typeof client.options.os);
  console.log("options.metadata:", JSON.stringify(await client.options.metadata));

  // Is mongodb/lib/bson resolving to the same bson as the top-level one?
  const topBson = require("bson");
  const drvBson = require("mongodb/lib/bson");
  const same = topBson === drvBson || topBson.BSON === drvBson.BSON;
  console.log("same bson instance:", same, "top keys:", Object.keys(topBson).length, "drv keys:", Object.keys(drvBson).length);

  await mongod.stop();
});
