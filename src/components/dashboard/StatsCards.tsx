import { FolderHeart, FolderOpen, Layers, Star } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { getCollectionStats } from "@/lib/db/collections";
import { items, itemTypes } from "@/lib/mock-data";

// Per-type counts are the library totals; `items` is only a sample of them.
const ITEM_COUNT = itemTypes.reduce((sum, type) => sum + type.itemCount, 0);
const FAVORITE_ITEM_COUNT = items.filter((item) => item.isFavorite).length;

export async function StatsCards() {
  const collections = await getCollectionStats();
  const stats = [
    { label: "Items", icon: Layers, value: ITEM_COUNT },
    { label: "Collections", icon: FolderOpen, value: collections.total },
    { label: "Favorite items", icon: Star, value: FAVORITE_ITEM_COUNT },
    { label: "Favorite collections", icon: FolderHeart, value: collections.favorites },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {stats.map(({ label, icon: Icon, value }) => (
        <Card key={label}>
          <CardContent className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="text-2xl font-semibold">{value}</p>
            </div>
            <Icon className="size-4 shrink-0 text-muted-foreground" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
