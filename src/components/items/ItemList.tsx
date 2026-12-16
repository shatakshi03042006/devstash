import { Layers, type LucideIcon } from "lucide-react";

import { ItemCard } from "@/components/items/ItemCard";
import { EmptyState } from "@/components/shared/EmptyState";
import type { DashboardItem } from "@/lib/db/items";

interface ItemListProps {
  items: DashboardItem[];
  emptyTitle: string;
  emptyDescription?: string;
  emptyIcon?: LucideIcon;
  emptyIconClassName?: string;
}

export function ItemList({
  items,
  emptyTitle,
  emptyDescription,
  emptyIcon = Layers,
  emptyIconClassName,
}: ItemListProps) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        iconClassName={emptyIconClassName}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {items.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </div>
  );
}
