const Product = require("../models/Product");
const Category = require("../models/Category");
const { CATEGORIES, PRODUCTS } = require("../catalog-expansion");
const { PRODUCTS: PRODUCTS_V2 } = require("../catalog-expansion-v2");

/* Populate a brand-new deployment without touching any existing store data. */
async function bootstrapCatalogIfEmpty() {
  const existingProducts = await Product.countDocuments();
  if (existingProducts > 0) {
    console.log(`Catalog bootstrap skipped (${existingProducts} products already exist)`);
    return 0;
  }

  const products = [...PRODUCTS, ...PRODUCTS_V2];
  const categoryImages = new Map(CATEGORIES.map((category) => [category.name, category.image]));
  const categoryNames = [...new Set(products.map((product) => product.category))];

  for (const [displayOrder, name] of categoryNames.entries()) {
    await Category.updateOne(
      { name },
      { $setOnInsert: {
        name,
        image: categoryImages.get(name) || "",
        description: `Shop the latest ${name.toLowerCase()} collection at BlueShell.`,
        displayOrder: displayOrder + 1,
        status: "Active",
      } },
      { upsert: true }
    );
  }

  await Product.insertMany(products);
  console.log(`Catalog bootstrap inserted ${products.length} products`);
  return products.length;
}

module.exports = { bootstrapCatalogIfEmpty };
