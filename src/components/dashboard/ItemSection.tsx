import type { LucideIcon } from "lucide-react";

import { ItemRow } from "@/components/dashboard/ItemRow";
import type { DashboardItem } from "@/lib/db/items";

interface ItemSectionProps {
  title: string;
  icon: LucideIcon;
  list: DashboardItem[];
}

export function ItemSection({ title, icon: Icon, list }: ItemSectionProps) {
  if (list.length === 0) return null;

  return (
    <section className="flex flex-col gap-4">
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <Icon className="size-4 text-muted-foreground" />
        {title}
      </h2>
      <div className="flex flex-col gap-3">
        {list.map((item) => (
          <ItemRow key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
