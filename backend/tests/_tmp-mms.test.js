const { MongoMemoryServer } = require("mongodb-memory-server");
const mongoose = require("mongoose");

jest.setTimeout(60000);

test("mms + mongoose connect works under jest", async () => {
  console.log("step: create()");
  const t0 = Date.now();
  const mongod = await MongoMemoryServer.create();
  console.log("step: created in", Date.now() - t0, "ms ->", mongod.getUri());
  console.log("step: mongoose.connect()");
  await mongoose.connect(mongod.getUri());
  console.log("step: connected, readyState =", mongoose.connection.readyState);
  await mongoose.disconnect();
  await mongod.stop();
  console.log("step: done");
});
