import { Star } from "lucide-react";
import Link from "next/link";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardCollection } from "@/lib/db/collections";
import { getTypeStyleByKey } from "@/lib/item-types";
import { cn } from "@/lib/utils";

interface CollectionCardProps {
  collection: DashboardCollection;
}

export function CollectionCard({ collection }: CollectionCardProps) {
  return (
    <Link href={`/collections/${collection.id}`} className="block rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
      <Card className={cn("border-l-2 transition-colors hover:bg-muted/50", getTypeStyleByKey(collection.typeKeys[0] ?? "file").border)}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {collection.name}
            {collection.isFavorite && (
              <Star aria-label="Favorite" className="size-4 fill-yellow-500 text-yellow-500" />
            )}
          </CardTitle>
          <CardDescription>{collection.itemCount} {collection.itemCount === 1 ? "item" : "items"}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="text-muted-foreground">{collection.description}</p>
          <div className="flex gap-2">
            {collection.typeKeys.map((key) => {
              const { icon: Icon, text } = getTypeStyleByKey(key);
              return <Icon key={key} className={cn("size-4", text)} />;
            })}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
