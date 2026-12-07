import { FolderHeart, FolderOpen, Layers, Star } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { collections, items, itemTypes } from "@/lib/mock-data";

const STATS = [
  // Per-type counts are the library totals; `items` is only a sample of them.
  { label: "Items", icon: Layers, value: itemTypes.reduce((sum, type) => sum + type.itemCount, 0) },
  { label: "Collections", icon: FolderOpen, value: collections.length },
  { label: "Favorite items", icon: Star, value: items.filter((item) => item.isFavorite).length },
  {
    label: "Favorite collections",
    icon: FolderHeart,
    value: collections.filter((collection) => collection.isFavorite).length,
  },
];

export function StatsCards() {
  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {STATS.map(({ label, icon: Icon, value }) => (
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
