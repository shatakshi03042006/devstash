import { FolderOpen, Layers } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCollectionStats } from "@/lib/db/collections";
import { getItemStats, getSystemItemTypes } from "@/lib/db/items";
import { getTypeStyleByKey } from "@/lib/item-types";
import { cn } from "@/lib/utils";

export async function ProfileStats() {
  const [items, collections, types] = await Promise.all([
    getItemStats(),
    getCollectionStats(),
    getSystemItemTypes(),
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Usage</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <dl className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <Layers className="size-4 text-muted-foreground" />
            <dt className="text-muted-foreground">Items</dt>
            <dd className="font-semibold">{items.total}</dd>
          </div>
          <div className="flex items-center gap-3">
            <FolderOpen className="size-4 text-muted-foreground" />
            <dt className="text-muted-foreground">Collections</dt>
            <dd className="font-semibold">{collections.total}</dd>
          </div>
        </dl>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {types.map((type) => {
            const { icon: Icon, text } = getTypeStyleByKey(type.key);
            return (
              <li key={type.id} className="flex items-center gap-2">
                <Icon className={cn("size-4", text)} />
                <span className="capitalize">{type.name}s</span>
                <span className="ml-auto font-medium">{type.itemCount}</span>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
