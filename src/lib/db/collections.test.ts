import { beforeEach, describe, expect, it, vi } from "vitest";

const { prisma } = vi.hoisted(() => ({
  prisma: { collection: { create: vi.fn(), findFirst: vi.fn(), findMany: vi.fn() } },
}));

vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("@/lib/prisma", () => ({ prisma }));
vi.mock("@/lib/db/current-user", () => ({ getUserId: vi.fn().mockResolvedValue("user_1") }));

import { Prisma } from "@/generated/prisma/client";
import { createCollection, getAllCollections, getCollectionById } from "@/lib/db/collections";

function prismaError(code: string) {
  return new Prisma.PrismaClientKnownRequestError("failed", { code, clientVersion: "test" });
}

beforeEach(() => vi.clearAllMocks());

describe("createCollection", () => {
  it("creates the collection for the signed-in user", async () => {
    prisma.collection.create.mockResolvedValue({ id: "c_1" });

    expect(await createCollection({ name: "React", description: "Hooks" })).toEqual({ id: "c_1" });
    expect(prisma.collection.create).toHaveBeenCalledWith({
      data: { userId: "user_1", name: "React", description: "Hooks" },
      select: { id: true },
    });
  });

  it("returns null when the user already has that name", async () => {
    prisma.collection.create.mockRejectedValue(prismaError("P2002"));

    expect(await createCollection({ name: "React" })).toBeNull();
  });

  it("rethrows other database errors", async () => {
    prisma.collection.create.mockRejectedValue(prismaError("P1001"));

    await expect(createCollection({ name: "React" })).rejects.toThrow("failed");
  });
});

describe("getAllCollections", () => {
  it("lists every collection the user owns without a limit", async () => {
    prisma.collection.findMany.mockResolvedValue([]);

    expect(await getAllCollections()).toEqual([]);
    const args = prisma.collection.findMany.mock.calls[0][0];
    expect(args.where).toEqual({ userId: "user_1" });
    expect(args.take).toBeUndefined();
  });
});

describe("getCollectionById", () => {
  it("only finds the signed-in user's collection", async () => {
    prisma.collection.findFirst.mockResolvedValue({ id: "c1", name: "A", description: null });

    expect(await getCollectionById("c1")).toEqual({ id: "c1", name: "A", description: null });
    expect(prisma.collection.findFirst).toHaveBeenCalledWith({
      where: { id: "c1", userId: "user_1" },
      select: { id: true, name: true, description: true },
    });
  });

  it("returns null for a missing or foreign collection", async () => {
    prisma.collection.findFirst.mockResolvedValue(null);

    expect(await getCollectionById("nope")).toBeNull();
  });
});
