import { Star } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getTypeStyle } from "@/lib/item-types";
import type { collections } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

interface CollectionCardProps {
  collection: (typeof collections)[number];
}

export function CollectionCard({ collection }: CollectionCardProps) {
  return (
    <Card className={cn("border-l-2", getTypeStyle(collection.defaultTypeId).border)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {collection.name}
          {collection.isFavorite && (
            <Star aria-label="Favorite" className="size-4 fill-yellow-500 text-yellow-500" />
          )}
        </CardTitle>
        <CardDescription>{collection.itemCount} items</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="text-muted-foreground">{collection.description}</p>
        <div className="flex gap-2">
          {collection.typeIds.map((typeId) => {
            const { icon: Icon, text } = getTypeStyle(typeId);
            return <Icon key={typeId} className={cn("size-4", text)} />;
          })}
        </div>
      </CardContent>
    </Card>
  );
}
