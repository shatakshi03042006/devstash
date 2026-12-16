import { beforeEach, describe, expect, it, vi } from "vitest";

const { prisma, getAllCollections } = vi.hoisted(() => ({
  prisma: { $queryRaw: vi.fn() },
  getAllCollections: vi.fn(),
}));

vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("@/lib/prisma", () => ({ prisma }));
vi.mock("@/lib/db/current-user", () => ({
  getUserId: vi.fn().mockResolvedValue("user_1"),
}));
vi.mock("@/lib/db/collections", () => ({ getAllCollections }));

import { getSearchData } from "@/lib/db/search";

beforeEach(() => vi.clearAllMocks());

describe("getSearchData", () => {
  it("returns the user's items with previews and their collections", async () => {
    prisma.$queryRaw.mockResolvedValue([
      {
        id: "i1",
        title: "Hook",
        description: null,
        content: "const  a = 1;\nconst b = 2;",
        url: null,
        typeKey: "snippet",
      },
    ]);
    getAllCollections.mockResolvedValue([
      {
        id: "c1",
        name: "React",
        description: "x",
        isFavorite: true,
        itemCount: 3,
        typeKeys: ["snippet"],
      },
    ]);

    expect(await getSearchData()).toEqual({
      items: [
        {
          id: "i1",
          title: "Hook",
          typeKey: "snippet",
          preview: "const a = 1; const b = 2;",
        },
      ],
      collections: [{ id: "c1", name: "React", itemCount: 3 }],
    });
    // The query is scoped to the signed-in user and only reads a short start of the content.
    const [strings, ...values] = prisma.$queryRaw.mock.calls[0];
    expect(strings.join("?")).toContain('WHERE i."userId" = ?');
    expect(values).toContain("user_1");
  });
});
