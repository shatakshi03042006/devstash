import { connection } from "next/server";

import { Prisma } from "@/generated/prisma/client";
import { getUserId } from "@/lib/db/current-user";
import {
  COLLECTIONS_PER_PAGE,
  DASHBOARD_COLLECTIONS_LIMIT,
} from "@/lib/constants";
import { getTotalPages, type PageResult } from "@/lib/pagination";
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

async function findCollections(
  where: Prisma.CollectionWhereInput,
  { skip, take }: { skip?: number; take?: number } = {},
): Promise<DashboardCollection[]> {
  await connection();
  const userId = await getUserId();

  const collections = await prisma.collection.findMany({
    where: { ...where, userId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip,
    take,
    select: {
      id: true,
      name: true,
      description: true,
      isFavorite: true,
      defaultType: { select: { key: true } },
      items: {
        select: { item: { select: { itemType: { select: { key: true } } } } },
      },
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

// Unpaginated; only for callers that need every collection (e.g. global search).
export function getAllCollections() {
  return findCollections({});
}

export async function getCollectionsPage(
  page = 1,
): Promise<PageResult<DashboardCollection>> {
  await connection();
  const userId = await getUserId();

  const [items, total] = await Promise.all([
    findCollections(
      {},
      { skip: (page - 1) * COLLECTIONS_PER_PAGE, take: COLLECTIONS_PER_PAGE },
    ),
    prisma.collection.count({ where: { userId } }),
  ]);

  return {
    items,
    total,
    page,
    totalPages: getTotalPages(total, COLLECTIONS_PER_PAGE),
  };
}

export interface CollectionDetails {
  id: string;
  name: string;
  description: string | null;
  isFavorite: boolean;
}

// Returns null when the collection doesn't exist or belongs to someone else.
export async function getCollectionById(
  id: string,
): Promise<CollectionDetails | null> {
  await connection();
  const userId = await getUserId();

  return prisma.collection.findFirst({
    where: { id, userId },
    select: { id: true, name: true, description: true, isFavorite: true },
  });
}

export function getRecentCollections(limit = DASHBOARD_COLLECTIONS_LIMIT) {
  return findCollections({}, { take: limit });
}

export async function getSidebarCollections(recentLimit = 5) {
  const [favorites, recent] = await Promise.all([
    findCollections({ isFavorite: true }),
    findCollections({ isFavorite: false }, { take: recentLimit }),
  ]);

  return { favorites, recent };
}

export async function getCollectionStats() {
  await connection();
  const userId = await getUserId();

  const [total, favorites] = await Promise.all([
    prisma.collection.count({ where: { userId } }),
    prisma.collection.count({ where: { userId, isFavorite: true } }),
  ]);

  return { total, favorites };
}

export interface NewCollectionData {
  name: string;
  description?: string;
}

// Returns null when the user already has a collection with this name.
export async function createCollection(data: NewCollectionData) {
  const userId = await getUserId();

  try {
    return await prisma.collection.create({
      data: { userId, name: data.name, description: data.description },
      select: { id: true },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    )
      return null;
    throw error;
  }
}

export interface UpdateCollectionData {
  name: string;
  description?: string;
}

// Another user's collection is "not-found" too.
export async function updateCollection(
  id: string,
  data: UpdateCollectionData,
): Promise<"updated" | "not-found" | "duplicate"> {
  const userId = await getUserId();

  try {
    const { count } = await prisma.collection.updateMany({
      where: { id, userId },
      // An empty description clears the stored one.
      data: { name: data.name, description: data.description ?? null },
    });
    return count > 0 ? "updated" : "not-found";
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return "duplicate";
    }
    throw error;
  }
}

// Returns false when the collection doesn't exist or belongs to someone else.
export async function deleteCollection(id: string) {
  const userId = await getUserId();

  // Only the item links are removed (by cascade); the items themselves stay.
  const { count } = await prisma.collection.deleteMany({
    where: { id, userId },
  });
  return count > 0;
}
