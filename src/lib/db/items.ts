import { connection } from "next/server";

import type { Prisma } from "@/generated/prisma/client";
import { getUserId } from "@/lib/db/current-user";
import { DASHBOARD_RECENT_ITEMS_LIMIT, ITEMS_PER_PAGE } from "@/lib/constants";
import { compareTypeKeys } from "@/lib/item-types";
import { getTotalPages, type PageResult } from "@/lib/pagination";
import { prisma } from "@/lib/prisma";

export interface DashboardItem {
  id: string;
  title: string;
  description: string | null;
  isFavorite: boolean;
  isPinned: boolean;
  createdAt: Date;
  typeKey: string;
  tags: string[];
}

async function findItems(
  where: Prisma.ItemWhereInput,
  { skip, take }: { skip?: number; take?: number } = {},
): Promise<DashboardItem[]> {
  await connection();
  const userId = await getUserId();

  const items = await prisma.item.findMany({
    where: { ...where, userId },
    orderBy: { createdAt: "desc" },
    skip,
    take,
    select: {
      id: true,
      title: true,
      description: true,
      isFavorite: true,
      isPinned: true,
      createdAt: true,
      itemType: { select: { key: true } },
      tags: { select: { tag: { select: { name: true } } }, orderBy: { tag: { name: "asc" } } },
    },
  });

  return items.map(({ itemType, tags, ...item }) => ({
    ...item,
    typeKey: itemType.key,
    tags: tags.map(({ tag }) => tag.name),
  }));
}

export function getPinnedItems() {
  return findItems({ isPinned: true });
}

// Fetches one page of items plus the total count, never the full list.
async function findItemsPage(
  where: Prisma.ItemWhereInput,
  page: number,
): Promise<PageResult<DashboardItem>> {
  await connection();
  const userId = await getUserId();

  const [items, total] = await Promise.all([
    findItems(where, { skip: (page - 1) * ITEMS_PER_PAGE, take: ITEMS_PER_PAGE }),
    prisma.item.count({ where: { ...where, userId } }),
  ]);

  return { items, total, page, totalPages: getTotalPages(total, ITEMS_PER_PAGE) };
}

export function getItemsByType(typeKey: string, page = 1) {
  return findItemsPage({ itemType: { key: typeKey } }, page);
}

export function getItemsByCollection(collectionId: string, page = 1) {
  return findItemsPage({ collections: { some: { collectionId } } }, page);
}

export function getRecentItems(limit = DASHBOARD_RECENT_ITEMS_LIMIT) {
  return findItems({}, { take: limit });
}

export async function getItemStats() {
  await connection();
  const userId = await getUserId();

  const [total, favorites] = await Promise.all([
    prisma.item.count({ where: { userId } }),
    prisma.item.count({ where: { userId, isFavorite: true } }),
  ]);

  return { total, favorites };
}

export async function getSystemItemTypes() {
  await connection();
  const userId = await getUserId();

  const types = await prisma.itemType.findMany({
    where: { isSystem: true },
    select: {
      id: true,
      key: true,
      name: true,
      _count: { select: { items: { where: { userId } } } },
    },
  });

  return types
    .map(({ _count, ...type }) => ({ ...type, itemCount: _count.items }))
    .sort((a, b) => compareTypeKeys(a.key, b.key));
}

export interface NewItemData {
  typeKey: string;
  title: string;
  description?: string;
  content?: string;
  language?: string;
  url?: string;
  tags: string[];
}

// Returns null when the type isn't a system type.
export async function createItem(data: NewItemData) {
  const userId = await getUserId();

  const itemType = await prisma.itemType.findFirst({
    where: { key: data.typeKey, isSystem: true },
    select: { id: true },
  });
  if (!itemType) return null;

  return prisma.item.create({
    data: {
      userId,
      itemTypeId: itemType.id,
      title: data.title,
      description: data.description,
      content: data.content,
      language: data.language,
      url: data.url,
      contentKind: data.url ? "URL" : "TEXT",
      tags: {
        create: data.tags.map((name) => ({
          tag: {
            connectOrCreate: { where: { userId_name: { userId, name } }, create: { userId, name } },
          },
        })),
      },
    },
    select: { id: true },
  });
}

// Returns false when the item doesn't exist or belongs to someone else.
export async function deleteItem(id: string) {
  const userId = await getUserId();

  // Tag and collection links are removed by cascade.
  const { count } = await prisma.item.deleteMany({ where: { id, userId } });
  return count > 0;
}
