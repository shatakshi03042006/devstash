import { hash } from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { prisma, signOut } = vi.hoisted(() => ({
  prisma: {
    user: { findUnique: vi.fn(), findUniqueOrThrow: vi.fn(), update: vi.fn(), delete: vi.fn() },
    verificationToken: { deleteMany: vi.fn() },
    item: { deleteMany: vi.fn() },
    $transaction: vi.fn(),
  },
  signOut: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({ prisma }));
vi.mock("@/auth", () => ({ signOut }));
vi.mock("@/lib/db/current-user", () => ({ getUserId: vi.fn().mockResolvedValue("user_1") }));

import { changePassword, deleteAccount } from "@/actions/profile";

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

const validForm = {
  currentPassword: "oldpassword1",
  password: "newpassword1",
  confirmPassword: "newpassword1",
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("changePassword", () => {
  it("returns a validation error without touching the database", async () => {
    const result = await changePassword({}, form({ ...validForm, confirmPassword: "nope" }));

    expect(result.error).toBe("Passwords do not match");
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it("rejects accounts without a password (GitHub)", async () => {
    prisma.user.findUnique.mockResolvedValue({ passwordHash: null });

    expect(await changePassword({}, form(validForm))).toEqual({ error: "This account has no password." });
  });

  it("rejects a wrong current password", async () => {
    prisma.user.findUnique.mockResolvedValue({ passwordHash: await hash("something-else", 4) });

    expect(await changePassword({}, form(validForm))).toEqual({ error: "Current password is incorrect" });
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it("stores a new hash when the current password is correct", async () => {
    prisma.user.findUnique.mockResolvedValue({ passwordHash: await hash("oldpassword1", 4) });

    expect(await changePassword({}, form(validForm))).toEqual({ success: true });

    const { where, data } = prisma.user.update.mock.calls[0][0];
    expect(where).toEqual({ id: "user_1" });
    expect(data.passwordHash).toMatch(/^\$2[aby]\$/);
    expect(data.passwordHash).not.toContain("newpassword1");
  });

  it("returns a generic error when the database fails", async () => {
    prisma.user.findUnique.mockRejectedValue(new Error("db down"));

    expect(await changePassword({}, form(validForm))).toEqual({
      error: "Something went wrong. Please try again.",
    });
  });
});

describe("deleteAccount", () => {
  it("refuses to delete the demo account", async () => {
    prisma.user.findUniqueOrThrow.mockResolvedValue({ email: "demo@devstash.io" });

    expect(await deleteAccount()).toEqual({ error: "The demo account can't be deleted." });
    expect(prisma.$transaction).not.toHaveBeenCalled();
    expect(signOut).not.toHaveBeenCalled();
  });

  it("deletes the user's data and signs out", async () => {
    prisma.user.findUniqueOrThrow.mockResolvedValue({ email: "ada@example.com" });

    expect(await deleteAccount()).toEqual({});
    expect(prisma.item.deleteMany).toHaveBeenCalledWith({ where: { userId: "user_1" } });
    expect(prisma.user.delete).toHaveBeenCalledWith({ where: { id: "user_1" } });
    expect(prisma.$transaction).toHaveBeenCalledOnce();
    expect(signOut).toHaveBeenCalledWith({ redirectTo: "/sign-in" });
  });

  it("does not sign out when deletion fails", async () => {
    prisma.user.findUniqueOrThrow.mockResolvedValue({ email: "ada@example.com" });
    prisma.$transaction.mockRejectedValue(new Error("db down"));

    expect(await deleteAccount()).toEqual({ error: "Something went wrong. Please try again." });
    expect(signOut).not.toHaveBeenCalled();
  });
});
