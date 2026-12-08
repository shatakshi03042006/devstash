import { connection } from "next/server";

import type { Prisma } from "@/generated/prisma/client";
import { DEMO_USER_EMAIL } from "@/lib/db/demo-user";
import { compareTypeKeys } from "@/lib/item-types";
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

const ownItems = { user: { email: DEMO_USER_EMAIL } } satisfies Prisma.ItemWhereInput;

async function findItems(where: Prisma.ItemWhereInput, limit?: number): Promise<DashboardItem[]> {
  await connection();

  const items = await prisma.item.findMany({
    where: { ...ownItems, ...where },
    orderBy: { createdAt: "desc" },
    take: limit,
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

export function getRecentItems(limit = 10) {
  return findItems({}, limit);
}

export async function getItemStats() {
  await connection();

  const [total, favorites] = await Promise.all([
    prisma.item.count({ where: ownItems }),
    prisma.item.count({ where: { ...ownItems, isFavorite: true } }),
  ]);

  return { total, favorites };
}

export async function getSystemItemTypes() {
  await connection();

  const types = await prisma.itemType.findMany({
    where: { isSystem: true },
    select: {
      id: true,
      key: true,
      name: true,
      _count: { select: { items: { where: ownItems } } },
    },
  });

  return types
    .map(({ _count, ...type }) => ({ ...type, itemCount: _count.items }))
    .sort((a, b) => compareTypeKeys(a.key, b.key));
}
