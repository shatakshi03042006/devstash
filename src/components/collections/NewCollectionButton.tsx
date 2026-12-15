"use client";

import { FolderPlus } from "lucide-react";
import { useCallback, useState } from "react";

import { NewCollectionForm } from "@/components/collections/NewCollectionForm";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function NewCollectionButton() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>
        <FolderPlus data-icon="inline-start" />
        <span className="hidden sm:inline">New Collection</span>
        <span className="sr-only sm:hidden">New Collection</span>
      </DialogTrigger>
      <DialogContent className="max-h-[90svh] grid-cols-[minmax(0,1fr)] overflow-x-hidden overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New collection</DialogTitle>
          <DialogDescription>Group related items together.</DialogDescription>
        </DialogHeader>
        <NewCollectionForm onCreated={close} />
      </DialogContent>
    </Dialog>
  );
}
