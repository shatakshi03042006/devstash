"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";

import { updateCollection } from "@/actions/collections";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Notice } from "@/components/shared/Notice";

interface EditCollectionDialogProps {
  collection: { id: string; name: string; description: string | null };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function EditCollectionForm({
  collection,
  onSaved,
}: {
  collection: EditCollectionDialogProps["collection"];
  onSaved: () => void;
}) {
  const [state, action, pending] = useActionState(updateCollection, {});

  // A ref, so a new onSaved on every render can't run the effect again for the same result.
  const onSavedRef = useRef(onSaved);
  useEffect(() => {
    onSavedRef.current = onSaved;
  });

  useEffect(() => {
    if (!state.success) return;
    toast.success("Collection updated");
    onSavedRef.current();
  }, [state]);

  useEffect(() => {
    if (state.error) toast.error(state.error);
  }, [state]);

  return (
    <form action={action} className="flex min-w-0 flex-col gap-4">
      <input type="hidden" name="id" value={collection.id} />

      <div className="flex flex-col gap-2">
        <Label htmlFor={`collection-name-${collection.id}`}>Name</Label>
        <Input
          id={`collection-name-${collection.id}`}
          name="name"
          required
          maxLength={100}
          autoComplete="off"
          defaultValue={collection.name}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={`collection-description-${collection.id}`}>
          Description
        </Label>
        <Textarea
          id={`collection-description-${collection.id}`}
          name="description"
          rows={3}
          maxLength={500}
          defaultValue={collection.description ?? ""}
        />
      </div>

      {state.error && <Notice variant="error">{state.error}</Notice>}

      <DialogFooter>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Save changes"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function EditCollectionDialog({
  collection,
  open,
  onOpenChange,
}: EditCollectionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] grid-cols-[minmax(0,1fr)] overflow-x-hidden overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit collection</DialogTitle>
          <DialogDescription>Change the name or description.</DialogDescription>
        </DialogHeader>
        <EditCollectionForm
          collection={collection}
          onSaved={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
