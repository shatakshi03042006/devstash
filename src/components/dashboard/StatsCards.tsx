import { FolderHeart, FolderOpen, Layers, Star } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { getCollectionStats } from "@/lib/db/collections";
import { getItemStats } from "@/lib/db/items";

export async function StatsCards() {
  const [items, collections] = await Promise.all([getItemStats(), getCollectionStats()]);
  // Each stat gets its own color, which tints the icon tile and the top edge of the card.
  const stats = [
    { label: "Items", icon: Layers, value: items.total, color: "text-blue-400" },
    { label: "Collections", icon: FolderOpen, value: collections.total, color: "text-violet-400" },
    { label: "Favorite items", icon: Star, value: items.favorites, color: "text-amber-400" },
    { label: "Favorite collections", icon: FolderHeart, value: collections.favorites, color: "text-pink-400" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {stats.map(({ label, icon: Icon, value, color }) => (
        <Card key={label} className={`relative transition-transform duration-200 hover:-translate-y-0.5 ${color}`}>
          <span className="absolute inset-x-0 top-0 h-0.5 bg-linear-to-r from-current to-transparent" />
          <CardContent className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm text-muted-foreground">{label}</p>
              <p className="text-3xl font-bold tracking-tight text-foreground">{value}</p>
            </div>
            <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-current/15 ring-1 ring-current/20">
              <Icon className="size-5" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
