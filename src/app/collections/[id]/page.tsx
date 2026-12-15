import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CollectionActions } from "@/components/collections/CollectionActions";
import { ItemList } from "@/components/items/ItemList";
import { Skeleton } from "@/components/ui/skeleton";
import { getCollectionById } from "@/lib/db/collections";
import { getItemsByCollection } from "@/lib/db/items";

async function CollectionItems({ params }: { params: PageProps<"/collections/[id]">["params"] }) {
  const { id } = await params;
  const collection = await getCollectionById(id);
  if (!collection) notFound();

  const items = await getItemsByCollection(collection.id);

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold">{collection.name}</h1>
          {collection.description && (
            <p className="text-muted-foreground">{collection.description}</p>
          )}
          <p className="text-muted-foreground">
            {items.length} {items.length === 1 ? "item" : "items"}
          </p>
        </div>
        <CollectionActions collection={collection} />
      </div>
      <ItemList items={items} emptyMessage="No items in this collection yet." />
    </>
  );
}

export default function CollectionPage({ params }: PageProps<"/collections/[id]">) {
  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={<Skeleton className="h-80" />}>
        <CollectionItems params={params} />
      </Suspense>
    </div>
  );
}
