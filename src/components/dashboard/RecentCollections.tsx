import { FolderOpen } from "lucide-react";
import Link from "next/link";

import { CollectionCard } from "@/components/dashboard/CollectionCard";
import { getRecentCollections } from "@/lib/db/collections";

export async function RecentCollections() {
  const collections = await getRecentCollections();

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <FolderOpen className="size-4 text-violet-400" />
          Collections
        </h2>
        <Link href="/collections" className="text-sm font-medium text-blue-400 hover:text-blue-300 hover:underline underline-offset-4">
          View all
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {collections.map((collection) => (
          <CollectionCard key={collection.id} collection={collection} />
        ))}
      </div>
    </section>
  );
}
