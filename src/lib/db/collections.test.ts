import { beforeEach, describe, expect, it, vi } from "vitest";

const { prisma } = vi.hoisted(() => ({
  prisma: { collection: { count: vi.fn(), create: vi.fn(), findFirst: vi.fn(), findMany: vi.fn(), updateMany: vi.fn(), deleteMany: vi.fn() } },
}));

vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("@/lib/prisma", () => ({ prisma }));
vi.mock("@/lib/db/current-user", () => ({ getUserId: vi.fn().mockResolvedValue("user_1") }));

import { Prisma } from "@/generated/prisma/client";
import {
  createCollection,
  deleteCollection,
  getAllCollections,
  getCollectionById,
  getCollectionsPage,
  updateCollection,
} from "@/lib/db/collections";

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
    prisma.collection.findFirst.mockResolvedValue({ id: "c1", name: "A", description: null, isFavorite: false });

    expect(await getCollectionById("c1")).toEqual({ id: "c1", name: "A", description: null, isFavorite: false });
    expect(prisma.collection.findFirst).toHaveBeenCalledWith({
      where: { id: "c1", userId: "user_1" },
      select: { id: true, name: true, description: true, isFavorite: true },
    });
  });

  it("returns null for a missing or foreign collection", async () => {
    prisma.collection.findFirst.mockResolvedValue(null);

    expect(await getCollectionById("nope")).toBeNull();
  });
});

describe("updateCollection", () => {
  it("updates only the signed-in user's collection and clears an empty description", async () => {
    prisma.collection.updateMany.mockResolvedValue({ count: 1 });

    expect(await updateCollection("c1", { name: "New" })).toBe("updated");
    expect(prisma.collection.updateMany).toHaveBeenCalledWith({
      where: { id: "c1", userId: "user_1" },
      data: { name: "New", description: null },
    });
  });

  it("returns not-found when nothing matched", async () => {
    prisma.collection.updateMany.mockResolvedValue({ count: 0 });

    expect(await updateCollection("c9", { name: "New" })).toBe("not-found");
  });

  it("returns duplicate for a name the user already has", async () => {
    prisma.collection.updateMany.mockRejectedValue(prismaError("P2002"));

    expect(await updateCollection("c1", { name: "Taken" })).toBe("duplicate");
  });

  it("rethrows other errors", async () => {
    prisma.collection.updateMany.mockRejectedValue(prismaError("P1001"));

    await expect(updateCollection("c1", { name: "New" })).rejects.toThrow();
  });
});

describe("deleteCollection", () => {
  it("only deletes the signed-in user's collection", async () => {
    prisma.collection.deleteMany.mockResolvedValue({ count: 1 });

    expect(await deleteCollection("c1")).toBe(true);
    expect(prisma.collection.deleteMany).toHaveBeenCalledWith({
      where: { id: "c1", userId: "user_1" },
    });
  });

  it("returns false when nothing matched", async () => {
    prisma.collection.deleteMany.mockResolvedValue({ count: 0 });

    expect(await deleteCollection("c9")).toBe(false);
  });
});

describe("getCollectionsPage", () => {
  it("fetches only the requested page and reports the totals", async () => {
    prisma.collection.findMany.mockResolvedValue([]);
    prisma.collection.count.mockResolvedValue(45);

    const result = await getCollectionsPage(2);

    const args = prisma.collection.findMany.mock.calls[0][0];
    expect(args.skip).toBe(21);
    expect(args.take).toBe(21);
    expect(prisma.collection.count).toHaveBeenCalledWith({ where: { userId: "user_1" } });
    expect(result).toMatchObject({ total: 45, page: 2, totalPages: 3 });
  });
});
