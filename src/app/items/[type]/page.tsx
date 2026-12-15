import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ItemList } from "@/components/items/ItemList";
import { Skeleton } from "@/components/ui/skeleton";
import { getItemsByType } from "@/lib/db/items";
import { getTypeKeyFromSlug } from "@/lib/item-types";

async function TypeItems({ params }: { params: PageProps<"/items/[type]">["params"] }) {
  const { type } = await params;
  const typeKey = getTypeKeyFromSlug(type);
  if (!typeKey) notFound();

  const items = await getItemsByType(typeKey);

  return (
    <>
      <div>
        <h1 className="text-2xl font-semibold capitalize">{type}</h1>
        <p className="text-muted-foreground">
          {items.length} {items.length === 1 ? "item" : "items"}
        </p>
      </div>
      <ItemList items={items} emptyMessage={`No ${typeKey} items yet.`} />
    </>
  );
}

export default function ItemsByTypePage({ params }: PageProps<"/items/[type]">) {
  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={<Skeleton className="h-80" />}>
        <TypeItems params={params} />
      </Suspense>
    </div>
  );
}
