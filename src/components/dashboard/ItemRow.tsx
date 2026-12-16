import { Pin, Star } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { DashboardItem } from "@/lib/db/items";
import { getTypeStyleByKey } from "@/lib/item-types";
import { cn } from "@/lib/utils";

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

interface ItemRowProps {
  item: DashboardItem;
}

export function ItemRow({ item }: ItemRowProps) {
  const { icon: Icon, text, border } = getTypeStyleByKey(item.typeKey);

  return (
    <Card className={cn("border-l-2 transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent/30 hover:shadow-lg hover:shadow-black/30", border)}>
      <CardContent className="flex items-start gap-4">
        <div className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg bg-current/15", text)}>
          <Icon className="size-4" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-medium">{item.title}</h3>
            {item.isPinned && (
              <Pin aria-label="Pinned" className="size-3.5 shrink-0 text-muted-foreground" />
            )}
            {item.isFavorite && (
              <Star
                aria-label="Favorite"
                className="size-3.5 shrink-0 fill-yellow-500 text-yellow-500"
              />
            )}
          </div>
          <p className="text-muted-foreground">{item.description}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            {item.tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
        <time dateTime={item.createdAt.toISOString()} className="shrink-0 text-xs text-muted-foreground">
          {DATE_FORMAT.format(item.createdAt)}
        </time>
      </CardContent>
    </Card>
  );
}
