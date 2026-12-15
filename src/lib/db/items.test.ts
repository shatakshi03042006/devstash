import { beforeEach, describe, expect, it, vi } from "vitest";

const { prisma } = vi.hoisted(() => ({
  prisma: {
    itemType: { findFirst: vi.fn() },
    item: { count: vi.fn(), create: vi.fn(), deleteMany: vi.fn(), findMany: vi.fn() },
  },
}));

vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("@/lib/prisma", () => ({ prisma }));
vi.mock("@/lib/db/current-user", () => ({ getUserId: vi.fn().mockResolvedValue("user_1") }));

import { createItem, deleteItem, getItemsByCollection } from "@/lib/db/items";

beforeEach(() => vi.clearAllMocks());

describe("createItem", () => {
  it("returns null for a type that isn't a system type", async () => {
    prisma.itemType.findFirst.mockResolvedValue(null);

    expect(await createItem({ typeKey: "nope", title: "T", tags: [] })).toBeNull();
    expect(prisma.item.create).not.toHaveBeenCalled();
  });

  it("creates a text item owned by the user", async () => {
    prisma.itemType.findFirst.mockResolvedValue({ id: "type_1" });
    prisma.item.create.mockResolvedValue({ id: "item_1" });

    await createItem({ typeKey: "note", title: "T", content: "body", tags: ["a"] });

    const { data } = prisma.item.create.mock.calls[0][0];
    expect(data).toMatchObject({
      userId: "user_1",
      itemTypeId: "type_1",
      contentKind: "TEXT",
      content: "body",
    });
    expect(data.tags.create).toEqual([
      {
        tag: {
          connectOrCreate: {
            where: { userId_name: { userId: "user_1", name: "a" } },
            create: { userId: "user_1", name: "a" },
          },
        },
      },
    ]);
  });

  it("marks an item with a URL as a link", async () => {
    prisma.itemType.findFirst.mockResolvedValue({ id: "type_2" });
    prisma.item.create.mockResolvedValue({ id: "item_2" });

    await createItem({ typeKey: "link", title: "T", url: "https://example.com", tags: [] });

    expect(prisma.item.create.mock.calls[0][0].data.contentKind).toBe("URL");
  });
});

describe("deleteItem", () => {
  it("only deletes the signed-in user's item", async () => {
    prisma.item.deleteMany.mockResolvedValue({ count: 1 });

    expect(await deleteItem("item_1")).toBe(true);
    expect(prisma.item.deleteMany).toHaveBeenCalledWith({ where: { id: "item_1", userId: "user_1" } });
  });

  it("returns false when nothing matched", async () => {
    prisma.item.deleteMany.mockResolvedValue({ count: 0 });

    expect(await deleteItem("item_9")).toBe(false);
  });
});

describe("getItemsByCollection", () => {
  it("filters by the collection and the signed-in user", async () => {
    prisma.item.findMany.mockResolvedValue([
      {
        id: "i1",
        title: "T",
        description: null,
        isFavorite: false,
        isPinned: false,
        createdAt: new Date(),
        itemType: { key: "note" },
        tags: [{ tag: { name: "a" } }],
      },
    ]);

    prisma.item.count.mockResolvedValue(50);

    const { items, total, page, totalPages } = await getItemsByCollection("c1", 2);

    expect(prisma.item.findMany.mock.calls[0][0].where).toEqual({
      collections: { some: { collectionId: "c1" } },
      userId: "user_1",
    });
    expect(items[0]).toMatchObject({ id: "i1", typeKey: "note", tags: ["a"] });
    expect({ total, page, totalPages }).toEqual({ total: 50, page: 2, totalPages: 3 });
  });

  it("only fetches the requested page", async () => {
    prisma.item.findMany.mockResolvedValue([]);
    prisma.item.count.mockResolvedValue(0);

    await getItemsByCollection("c1", 3);

    const args = prisma.item.findMany.mock.calls[0][0];
    expect(args.skip).toBe(42);
    expect(args.take).toBe(21);
  });
});
