const User = require("../models/User");
const { isEmail } = require("../utils/email");

/* Create the initial admin only when credentials are configured and no admin exists. */
async function bootstrapAdminIfConfigured() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email && !password) {
    console.log("Admin bootstrap skipped (ADMIN_EMAIL and ADMIN_PASSWORD are not set)");
    return false;
  }
  if (!email || !password) {
    throw new Error("Set both ADMIN_EMAIL and ADMIN_PASSWORD to create the initial admin account");
  }
  if (!isEmail(email)) {
    throw new Error("ADMIN_EMAIL must be a valid email address");
  }
  if (password.length < 6) {
    throw new Error("ADMIN_PASSWORD must be at least 6 characters");
  }

  const existingAdmin = await User.findOne({ role: "admin" });
  if (existingAdmin) {
    console.log("Admin bootstrap skipped (an admin account already exists)");
    return false;
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    console.warn("Admin bootstrap skipped (ADMIN_EMAIL is already registered as a non-admin account)");
    return false;
  }

  await User.create({
    name: "Store Admin",
    email,
    password,
    role: "admin",
  });
  console.log(`Initial admin account created for ${email}`);
  return true;
}

module.exports = { bootstrapAdminIfConfigured };
