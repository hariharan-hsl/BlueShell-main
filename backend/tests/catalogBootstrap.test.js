const Product = require("../models/Product");
const Category = require("../models/Category");
const { bootstrapCatalogIfEmpty } = require("../services/catalogBootstrap");

describe("empty catalog bootstrap", () => {
  test("seeds products and categories when no products exist", async () => {
    const inserted = await bootstrapCatalogIfEmpty();

    expect(inserted).toBeGreaterThan(0);
    expect(await Product.countDocuments({ status: "Active" })).toBe(inserted);
    expect(await Category.countDocuments()).toBeGreaterThan(0);
  });

  test("does not alter a catalog that already contains products", async () => {
    const existing = await Product.create({
      name: "My existing product",
      category: "Custom",
      price: 100,
      image: "/custom.png",
    });

    expect(await bootstrapCatalogIfEmpty()).toBe(0);
    expect(await Product.countDocuments()).toBe(1);
    expect((await Product.findById(existing._id)).name).toBe("My existing product");
  });
});
