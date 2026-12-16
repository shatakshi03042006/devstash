import { Star } from "lucide-react";
import Link from "next/link";

import { CollectionMenu } from "@/components/collections/CollectionMenu";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { DashboardCollection } from "@/lib/db/collections";
import { getTypeStyleByKey } from "@/lib/item-types";
import { cn } from "@/lib/utils";

interface CollectionCardProps {
  collection: DashboardCollection;
}

export function CollectionCard({ collection }: CollectionCardProps) {
  return (
    <Card
      className={cn(
        "relative border-l-2 transition-all duration-200 focus-within:ring-2 hover:-translate-y-0.5 hover:bg-accent/30 hover:shadow-lg hover:shadow-black/30",
        getTypeStyleByKey(collection.typeKeys[0] ?? "file").border,
      )}
    >
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          {/* The link's ::after covers the whole card, so a click anywhere else opens the
              collection. The menu sits above it (z-10) and doesn't navigate. */}
          <Link
            href={`/collections/${collection.id}`}
            className="truncate outline-none after:absolute after:inset-0 after:content-['']"
          >
            {collection.name}
          </Link>
          {collection.isFavorite && (
            <Star aria-label="Favorite" className="size-4 shrink-0 fill-yellow-500 text-yellow-500" />
          )}
        </CardTitle>
        <CardDescription>{collection.itemCount} {collection.itemCount === 1 ? "item" : "items"}</CardDescription>
        <CardAction>
          <CollectionMenu collection={collection} />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="text-muted-foreground">{collection.description}</p>
        <div className="flex gap-1.5">
          {collection.typeKeys.map((key) => {
            const { icon: Icon, text } = getTypeStyleByKey(key);
            return (
              <span key={key} className={cn("grid size-7 place-items-center rounded-md bg-current/15", text)}>
                <Icon className="size-3.5" />
              </span>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
