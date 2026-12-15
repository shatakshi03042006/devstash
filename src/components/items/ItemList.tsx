import { ItemCard } from "@/components/items/ItemCard";
import type { DashboardItem } from "@/lib/db/items";

interface ItemListProps {
  items: DashboardItem[];
  typeKey: string;
}

export function ItemList({ items, typeKey }: ItemListProps) {
  if (items.length === 0) {
    return <p className="text-muted-foreground">No {typeKey} items yet.</p>;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {items.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </div>
  );
}
