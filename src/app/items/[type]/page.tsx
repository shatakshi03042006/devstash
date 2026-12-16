import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { ItemList } from "@/components/items/ItemList";
import { Skeleton } from "@/components/ui/skeleton";
import { getItemsByType } from "@/lib/db/items";
import { getTypeKeyFromSlug, getTypeStyleByKey } from "@/lib/item-types";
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

  const style = getTypeStyleByKey(typeKey);
  const { items, total, totalPages } = await getItemsByType(typeKey, page);
  const basePath = `/items/${type}`;
  if (page > totalPages) redirect(totalPages === 1 ? basePath : `${basePath}?page=${totalPages}`);

  return (
    <>
      <PageHeader
        title={type.charAt(0).toUpperCase() + type.slice(1)}
        description={`${total} ${total === 1 ? "item" : "items"}`}
        icon={style.icon}
        iconClassName={style.text}
      />
      <ItemList items={items} emptyTitle={`No ${typeKey} items yet`} emptyDescription={`Use New Item in the top bar to save your first ${typeKey}.`} emptyIcon={style.icon} emptyIconClassName={style.text} />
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
