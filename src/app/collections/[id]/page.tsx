import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { CollectionActions } from "@/components/collections/CollectionActions";
import { Pagination } from "@/components/shared/Pagination";
import { ItemList } from "@/components/items/ItemList";
import { Skeleton } from "@/components/ui/skeleton";
import { getCollectionById } from "@/lib/db/collections";
import { getItemsByCollection } from "@/lib/db/items";
import { parsePage } from "@/lib/pagination";

interface CollectionItemsProps {
  params: PageProps<"/collections/[id]">["params"];
  searchParams: PageProps<"/collections/[id]">["searchParams"];
}

async function CollectionItems({ params, searchParams }: CollectionItemsProps) {
  const { id } = await params;
  const page = parsePage((await searchParams).page);
  const collection = await getCollectionById(id);
  if (!collection) notFound();

  const { items, total, totalPages } = await getItemsByCollection(collection.id, page);
  const basePath = `/collections/${collection.id}`;
  if (page > totalPages) redirect(totalPages === 1 ? basePath : `${basePath}?page=${totalPages}`);

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold">{collection.name}</h1>
          {collection.description && (
            <p className="text-muted-foreground">{collection.description}</p>
          )}
          <p className="text-muted-foreground">
            {total} {total === 1 ? "item" : "items"}
          </p>
        </div>
        <CollectionActions collection={collection} />
      </div>
      <ItemList items={items} emptyMessage="No items in this collection yet." />
      <Pagination page={page} totalPages={totalPages} basePath={basePath} />
    </>
  );
}

export default function CollectionPage({ params, searchParams }: PageProps<"/collections/[id]">) {
  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={<Skeleton className="h-80" />}>
        <CollectionItems params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
