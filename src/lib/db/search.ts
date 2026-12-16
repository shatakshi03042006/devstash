import { connection } from "next/server";

import { getAllCollections } from "@/lib/db/collections";
import { getUserId } from "@/lib/db/current-user";
import { prisma } from "@/lib/prisma";
import { toPreview } from "@/lib/search";

const SNIPPET_LENGTH = 300;
const MAX_SEARCH_ITEMS = 2000;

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

  // Only the start of the content is read: the palette shows a short preview, and items can
  // hold up to 100,000 characters each.
  const [items, collections] = await Promise.all([
    prisma.$queryRaw<
      {
        id: string;
        title: string;
        description: string | null;
        content: string | null;
        url: string | null;
        typeKey: string;
      }[]
    >`
      SELECT i."id", i."title", left(i."description", ${SNIPPET_LENGTH}) AS "description",
             left(i."content", ${SNIPPET_LENGTH}) AS "content", i."url", t."key" AS "typeKey"
      FROM "items" i
      JOIN "item_types" t ON t."id" = i."itemTypeId"
      WHERE i."userId" = ${userId}
      ORDER BY i."createdAt" DESC
      LIMIT ${MAX_SEARCH_ITEMS}`,
    getAllCollections(),
  ]);

  return {
    items: items.map(({ description, content, url, ...item }) => ({
      ...item,
      preview: toPreview({ description, content, url }),
    })),
    collections: collections.map(({ id, name, itemCount }) => ({
      id,
      name,
      itemCount,
    })),
  };
}
