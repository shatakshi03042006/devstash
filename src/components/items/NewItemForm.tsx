"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";

import { createItem } from "@/actions/items";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CREATABLE_TYPE_KEYS, type CreatableTypeKey } from "@/lib/item-schemas";

const TYPE_OPTIONS = CREATABLE_TYPE_KEYS.map((key) => ({
  value: key,
  label: key.charAt(0).toUpperCase() + key.slice(1),
}));

const HAS_LANGUAGE: CreatableTypeKey[] = ["snippet", "command"];

interface NewItemFormProps {
  defaultType?: CreatableTypeKey;
  onCreated: () => void;
}

export function NewItemForm({ defaultType = "snippet", onCreated }: NewItemFormProps) {
  const [type, setType] = useState<CreatableTypeKey>(defaultType);
  const [state, action, pending] = useActionState(createItem, {});

  useEffect(() => {
    if (!state.success) return;
    toast.success("Item created");
    onCreated();
  }, [state, onCreated]);

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="type">Type</Label>
        <Select
          name="type"
          value={type}
          items={TYPE_OPTIONS}
          onValueChange={(value) => value && setType(value as CreatableTypeKey)}
        >
          <SelectTrigger id="type" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TYPE_OPTIONS.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" required maxLength={200} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" rows={2} maxLength={2000} />
      </div>

      {type === "link" ? (
        <div className="flex flex-col gap-2">
          <Label htmlFor="url">URL</Label>
          <Input id="url" name="url" type="url" required placeholder="https://" />
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <Label htmlFor="content">Content</Label>
            <Textarea
              id="content"
              name="content"
              rows={6}
              required
              className={HAS_LANGUAGE.includes(type) ? "font-mono" : undefined}
            />
          </div>
          {HAS_LANGUAGE.includes(type) && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="language">Language</Label>
              <Input
                id="language"
                name="language"
                maxLength={50}
                placeholder={type === "command" ? "bash" : "typescript"}
                autoComplete="off"
              />
            </div>
          )}
        </>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="tags">Tags</Label>
        <Input id="tags" name="tags" placeholder="react, hooks (comma separated)" autoComplete="off" />
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}

      <DialogFooter>
        <Button type="submit" disabled={pending}>
          {pending ? "Creating..." : "Create item"}
        </Button>
      </DialogFooter>
    </form>
  );
}
