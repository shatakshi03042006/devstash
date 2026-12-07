import { collections, items } from "@/lib/mock-data";

// Mock collections have no timestamp, so recency comes from their newest item.
function lastItemDate(collectionId: string) {
  return items
    .filter((item) => item.collectionIds.includes(collectionId))
    .reduce((latest, item) => (item.createdAt > latest ? item.createdAt : latest), "");
}

export const recentCollections = [...collections].sort((a, b) =>
  lastItemDate(b.id).localeCompare(lastItemDate(a.id)),
);
