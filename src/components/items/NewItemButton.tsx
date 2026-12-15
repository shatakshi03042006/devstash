"use client";

import { Plus } from "lucide-react";
import { useCallback, useState } from "react";

import { NewItemForm } from "@/components/items/NewItemForm";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function NewItemButton() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <Plus data-icon="inline-start" />
        New Item
      </DialogTrigger>
      <DialogContent className="max-h-[90svh] grid-cols-[minmax(0,1fr)] overflow-x-hidden overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New item</DialogTitle>
          <DialogDescription>Save a snippet, prompt, command, note or link.</DialogDescription>
        </DialogHeader>
        <NewItemForm onCreated={close} />
      </DialogContent>
    </Dialog>
  );
}
