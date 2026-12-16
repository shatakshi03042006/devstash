"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";

import { createCollection } from "@/actions/collections";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Notice } from "@/components/shared/Notice";

export function NewCollectionForm({ onCreated }: { onCreated: () => void }) {
  const [state, action, pending] = useActionState(createCollection, {});

  useEffect(() => {
    if (!state.success) return;
    toast.success("Collection created");
    onCreated();
  }, [state, onCreated]);

  useEffect(() => {
    if (state.error) toast.error(state.error);
  }, [state]);

  return (
    <form action={action} className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="collection-name">Name</Label>
        <Input
          id="collection-name"
          name="name"
          required
          maxLength={100}
          autoComplete="off"
          autoFocus
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="collection-description">Description</Label>
        <Textarea id="collection-description" name="description" rows={3} maxLength={500} />
      </div>

      {state.error && (
        <Notice variant="error">
          {state.error}
        </Notice>
      )}

      <DialogFooter>
        <Button type="submit" disabled={pending}>
          {pending ? "Creating..." : "Create collection"}
        </Button>
      </DialogFooter>
    </form>
  );
}
