"use client";

import { Pencil, Star, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { DeleteCollectionDialog } from "@/components/collections/DeleteCollectionDialog";
import { EditCollectionDialog } from "@/components/collections/EditCollectionDialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CollectionActionsProps {
  collection: { id: string; name: string; description: string | null; isFavorite: boolean };
}

// Edit, favorite and delete buttons for the collection page header.
export function CollectionActions({ collection }: CollectionActionsProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  return (
    <div className="flex shrink-0 items-center gap-2">
      {/* Placeholder until favorites are built. */}
      <Button variant="outline" size="icon" disabled aria-label="Favorite (coming soon)">
        <Star className={cn(collection.isFavorite && "fill-yellow-500 text-yellow-500")} />
      </Button>
      <Button variant="outline" size="icon" aria-label="Edit collection" onClick={() => setEditing(true)}>
        <Pencil />
      </Button>
      <Button
        variant="outline"
        size="icon"
        aria-label="Delete collection"
        onClick={() => setDeleting(true)}
      >
        <Trash2 />
      </Button>

      <EditCollectionDialog collection={collection} open={editing} onOpenChange={setEditing} />
      <DeleteCollectionDialog
        id={collection.id}
        name={collection.name}
        open={deleting}
        onOpenChange={setDeleting}
        onDeleted={() => router.push("/collections")}
      />
    </div>
  );
}
