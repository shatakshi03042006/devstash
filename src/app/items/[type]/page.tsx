import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { Pagination } from "@/components/shared/Pagination";
import { ItemList } from "@/components/items/ItemList";
import { Skeleton } from "@/components/ui/skeleton";
import { getItemsByType } from "@/lib/db/items";
import { getTypeKeyFromSlug } from "@/lib/item-types";
import { parsePage } from "@/lib/pagination";

interface TypeItemsProps {
  params: PageProps<"/items/[type]">["params"];
  searchParams: PageProps<"/items/[type]">["searchParams"];
}

async function TypeItems({ params, searchParams }: TypeItemsProps) {
  const { type } = await params;
  const page = parsePage((await searchParams).page);
  const typeKey = getTypeKeyFromSlug(type);
  if (!typeKey) notFound();

  const { items, total, totalPages } = await getItemsByType(typeKey, page);
  const basePath = `/items/${type}`;
  if (page > totalPages) redirect(totalPages === 1 ? basePath : `${basePath}?page=${totalPages}`);

  return (
    <>
      <div>
        <h1 className="text-2xl font-semibold capitalize">{type}</h1>
        <p className="text-muted-foreground">
          {total} {total === 1 ? "item" : "items"}
        </p>
      </div>
      <ItemList items={items} emptyMessage={`No ${typeKey} items yet.`} />
      <Pagination page={page} totalPages={totalPages} basePath={basePath} />
    </>
  );
}

export default function ItemsByTypePage({ params, searchParams }: PageProps<"/items/[type]">) {
  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={<Skeleton className="h-80" />}>
        <TypeItems params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
