import { connection } from "next/server";

import { getAllCollections } from "@/lib/db/collections";
import { getUserId } from "@/lib/db/current-user";
import { prisma } from "@/lib/prisma";
import { toPreview } from "@/lib/search";

export interface SearchItem {
  id: string;
  title: string;
  typeKey: string;
  preview: string;
}

export interface SearchCollection {
  id: string;
  name: string;
  itemCount: number;
}

export interface SearchData {
  items: SearchItem[];
  collections: SearchCollection[];
}

// Everything the command palette searches, loaded once so the search itself runs in the browser.
export async function getSearchData(): Promise<SearchData> {
  await connection();
  const userId = await getUserId();

  const [items, collections] = await Promise.all([
    prisma.item.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        description: true,
        content: true,
        url: true,
        itemType: { select: { key: true } },
      },
    }),
    getAllCollections(),
  ]);

  return {
    items: items.map(({ itemType, description, content, url, ...item }) => ({
      ...item,
      typeKey: itemType.key,
      preview: toPreview({ description, content, url }),
    })),
    collections: collections.map(({ id, name, itemCount }) => ({ id, name, itemCount })),
  };
}
