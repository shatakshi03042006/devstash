import { Pin, Star } from "lucide-react";

import { ItemDrawer } from "@/components/items/ItemDrawer";
import { DeleteItemDialog } from "@/components/items/DeleteItemDialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardItem } from "@/lib/db/items";
import { getTypeStyleByKey } from "@/lib/item-types";
import { cn } from "@/lib/utils";

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

interface ItemCardProps {
  item: DashboardItem;
}

export function ItemCard({ item }: ItemCardProps) {
  const { border } = getTypeStyleByKey(item.typeKey);

  return (
    <Card className={cn("border-l-2 transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent/30 hover:shadow-lg hover:shadow-black/30", border)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ItemDrawer id={item.id} title={item.title} typeKey={item.typeKey} />
          {item.isPinned && (
            <Pin aria-label="Pinned" className="size-3.5 shrink-0 text-muted-foreground" />
          )}
          {item.isFavorite && (
            <Star aria-label="Favorite" className="size-3.5 shrink-0 fill-yellow-500 text-yellow-500" />
          )}
        </CardTitle>
        <CardDescription>
          <time dateTime={item.createdAt.toISOString()}>{DATE_FORMAT.format(item.createdAt)}</time>
        </CardDescription>
        <CardAction>
          <DeleteItemDialog id={item.id} title={item.title} />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="text-muted-foreground">{item.description}</p>
        {item.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {item.tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
