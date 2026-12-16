import { FolderOpen } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { CollectionActions } from "@/components/collections/CollectionActions";
import { PageHeader } from "@/components/shared/PageHeader";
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
      <PageHeader
        title={collection.name}
        description={[collection.description, `${total} ${total === 1 ? "item" : "items"}`].filter(Boolean).join(" · ")}
        icon={FolderOpen}
        iconClassName="text-violet-400"
      >
        <CollectionActions collection={collection} />
      </PageHeader>
      <ItemList
        items={items}
        emptyTitle="No items in this collection yet"
        emptyDescription="Items you add to this collection will show up here."
        emptyIcon={FolderOpen}
        emptyIconClassName="text-violet-400"
      />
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
