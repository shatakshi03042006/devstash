import { describe, expect, it } from "vitest";

import { changePasswordSchema, emailSchema, registerSchema } from "@/lib/auth-schemas";

const validRegister = {
  name: "Ada",
  email: "ada@example.com",
  password: "password123",
  confirmPassword: "password123",
};

describe("emailSchema", () => {
  it("trims and lowercases", () => {
    expect(emailSchema.parse("  Ada@Example.COM ")).toBe("ada@example.com");
  });

  it("rejects an invalid address", () => {
    expect(emailSchema.safeParse("not-an-email").success).toBe(false);
  });
});

describe("registerSchema", () => {
  it("accepts valid input", () => {
    expect(registerSchema.safeParse(validRegister).success).toBe(true);
  });

  it("rejects a short password", () => {
    const result = registerSchema.safeParse({ ...validRegister, password: "short", confirmPassword: "short" });
    expect(result.error?.issues[0].message).toBe("Password must be at least 8 characters");
  });

  it("rejects a password over bcrypt's 72 byte limit", () => {
    const long = "a".repeat(73);
    const result = registerSchema.safeParse({ ...validRegister, password: long, confirmPassword: long });
    expect(result.error?.issues[0].message).toBe("Password is too long");
  });

  it("rejects mismatched passwords", () => {
    const result = registerSchema.safeParse({ ...validRegister, confirmPassword: "different123" });
    expect(result.error?.issues[0]).toMatchObject({
      message: "Passwords do not match",
      path: ["confirmPassword"],
    });
  });

  it("rejects an empty name", () => {
    expect(registerSchema.safeParse({ ...validRegister, name: "  " }).success).toBe(false);
  });
});

describe("changePasswordSchema", () => {
  it("requires the current password", () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: "",
      password: "newpassword1",
      confirmPassword: "newpassword1",
    });
    expect(result.error?.issues[0].message).toBe("Enter your current password");
  });
});
