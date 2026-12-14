const User = require("../models/User");
const { bootstrapAdminIfConfigured } = require("../services/adminBootstrap");

const originalEmail = process.env.ADMIN_EMAIL;
const originalPassword = process.env.ADMIN_PASSWORD;

afterEach(() => {
  if (originalEmail === undefined) delete process.env.ADMIN_EMAIL;
  else process.env.ADMIN_EMAIL = originalEmail;
  if (originalPassword === undefined) delete process.env.ADMIN_PASSWORD;
  else process.env.ADMIN_PASSWORD = originalPassword;
});

describe("initial admin bootstrap", () => {
  test("creates an admin when credentials are configured and no admin exists", async () => {
    process.env.ADMIN_EMAIL = "admin@example.com";
    process.env.ADMIN_PASSWORD = "a-strong-password";

    expect(await bootstrapAdminIfConfigured()).toBe(true);
    const admin = await User.findOne({ email: "admin@example.com" });
    expect(admin.role).toBe("admin");
    expect(admin.password).not.toBe("a-strong-password");
    expect(await admin.matchPassword("a-strong-password")).toBe(true);
  });

  test("does not reset or replace an existing admin", async () => {
    process.env.ADMIN_EMAIL = "other-admin@example.com";
    process.env.ADMIN_PASSWORD = "new-password-123";
    await User.create({ name: "Existing Admin", email: "existing@example.com", password: "old-password", role: "admin" });

    expect(await bootstrapAdminIfConfigured()).toBe(false);
    expect(await User.countDocuments()).toBe(1);
  });

  test("does not promote a registered customer to admin", async () => {
    process.env.ADMIN_EMAIL = "customer@example.com";
    process.env.ADMIN_PASSWORD = "new-password-123";
    await User.create({ name: "Customer", email: "customer@example.com", password: "customer-password" });

    expect(await bootstrapAdminIfConfigured()).toBe(false);
    expect((await User.findOne({ email: "customer@example.com" })).role).toBe("user");
  });
});
