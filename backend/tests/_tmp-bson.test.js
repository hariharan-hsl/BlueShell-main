jest.setTimeout(30000);

test("BSON serialize Map under jest", () => {
  const BSON = require("bson");
  const m = new Map().set("driver", { name: "nodejs", version: "7.10.0" });
  const buf = BSON.serialize(m);
  console.log("serialize(Map).byteLength =", buf.byteLength, "hex =", buf.toString("hex"));
  console.log("deserialize =", JSON.stringify(BSON.deserialize(buf)));
  const buf2 = BSON.serialize({ driver: { name: "nodejs", version: "7.10.0" } });
  console.log("plain obj byteLength =", buf2.byteLength);
  console.log("which bson export keys:", Object.keys(BSON).slice(0, 10).join(","));
});
