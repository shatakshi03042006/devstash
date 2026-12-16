import { FolderOpen } from "lucide-react";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { CollectionCard } from "@/components/dashboard/CollectionCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { getCollectionsPage } from "@/lib/db/collections";
import { parsePage } from "@/lib/pagination";

async function AllCollections({ searchParams }: { searchParams: PageProps<"/collections">["searchParams"] }) {
  const page = parsePage((await searchParams).page);
  const { items: collections, total, totalPages } = await getCollectionsPage(page);
  if (page > totalPages) redirect(totalPages === 1 ? "/collections" : `/collections?page=${totalPages}`);

  return (
    <>
      <PageHeader
        title="Collections"
        description={`${total} ${total === 1 ? "collection" : "collections"}`}
        icon={FolderOpen}
        iconClassName="text-violet-400"
      />
      {collections.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          iconClassName="text-violet-400"
          title="No collections yet"
          description="Use New Collection in the top bar to group related items together."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {collections.map((collection) => (
            <CollectionCard key={collection.id} collection={collection} />
          ))}
        </div>
      )}
      <Pagination page={page} totalPages={totalPages} basePath="/collections" />
    </>
  );
}

export default function CollectionsPage({ searchParams }: PageProps<"/collections">) {
  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={<Skeleton className="h-80" />}>
        <AllCollections searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
