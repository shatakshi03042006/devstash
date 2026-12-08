import { connection } from "next/server";

import type { Prisma } from "@/generated/prisma/client";
import { DEMO_USER_EMAIL } from "@/lib/db/demo-user";
import { prisma } from "@/lib/prisma";

export interface DashboardCollection {
  id: string;
  name: string;
  description: string | null;
  isFavorite: boolean;
  itemCount: number;
  // Most used first; falls back to the default type when the collection is empty.
  typeKeys: string[];
}

function rankTypeKeys(keys: string[], defaultKey?: string) {
  if (keys.length === 0) return defaultKey ? [defaultKey] : [];

  const counts = new Map<string, number>();
  for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1);

  // Ties go to the default type, then alphabetically, so the order is stable.
  return [...counts.keys()].sort(
    (a, b) =>
      counts.get(b)! - counts.get(a)! ||
      Number(b === defaultKey) - Number(a === defaultKey) ||
      a.localeCompare(b),
  );
}

const ownCollections = { user: { email: DEMO_USER_EMAIL } } satisfies Prisma.CollectionWhereInput;

async function findCollections(
  where: Prisma.CollectionWhereInput,
  limit?: number,
): Promise<DashboardCollection[]> {
  await connection();

  const collections = await prisma.collection.findMany({
    where: { ...ownCollections, ...where },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      name: true,
      description: true,
      isFavorite: true,
      defaultType: { select: { key: true } },
      items: { select: { item: { select: { itemType: { select: { key: true } } } } } },
    },
  });

  return collections.map(({ items, defaultType, ...collection }) => ({
    ...collection,
    itemCount: items.length,
    typeKeys: rankTypeKeys(
      items.map(({ item }) => item.itemType.key),
      defaultType?.key,
    ),
  }));
}

export function getRecentCollections(limit = 6) {
  return findCollections({}, limit);
}

export async function getSidebarCollections(recentLimit = 5) {
  const [favorites, recent] = await Promise.all([
    findCollections({ isFavorite: true }),
    findCollections({ isFavorite: false }, recentLimit),
  ]);

  return { favorites, recent };
}

export async function getCollectionStats() {
  await connection();

  const [total, favorites] = await Promise.all([
    prisma.collection.count({ where: ownCollections }),
    prisma.collection.count({ where: { ...ownCollections, isFavorite: true } }),
  ]);

  return { total, favorites };
}
