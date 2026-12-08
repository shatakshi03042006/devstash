import { FolderHeart, FolderOpen, Layers, Star } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { getCollectionStats } from "@/lib/db/collections";
import { getItemStats } from "@/lib/db/items";

export async function StatsCards() {
  const [items, collections] = await Promise.all([getItemStats(), getCollectionStats()]);
  const stats = [
    { label: "Items", icon: Layers, value: items.total },
    { label: "Collections", icon: FolderOpen, value: collections.total },
    { label: "Favorite items", icon: Star, value: items.favorites },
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
