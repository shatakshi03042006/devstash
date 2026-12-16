"use client";

import { Pencil } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { explainCode } from "@/actions/ai";
import { getItem } from "@/actions/items";
import { CodeEditor } from "@/components/items/CodeEditor";
import { ItemForm } from "@/components/items/ItemForm";
import { MarkdownEditor } from "@/components/items/MarkdownEditor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Notice } from "@/components/shared/Notice";
import type { ItemDetail } from "@/lib/db/items";
import { CREATABLE_TYPE_KEYS } from "@/lib/item-schemas";
import { getTypeStyleByKey } from "@/lib/item-types";
import { cn } from "@/lib/utils";

const CODE_TYPES = ["snippet", "command"];

function ItemView({ item, isPro }: { item: ItemDetail; isPro: boolean }) {
  return (
    <div className="flex min-w-0 flex-col gap-4">
      {item.description && (
        <p className="text-muted-foreground">{item.description}</p>
      )}
      {item.url && (
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all text-blue-500 underline underline-offset-4"
        >
          {item.url}
        </a>
      )}
      {item.content !== null &&
        (CODE_TYPES.includes(item.typeKey) ? (
          <CodeEditor
            value={item.content}
            language={item.language ?? ""}
            explain={{ isPro, run: () => explainCode(item.id) }}
          />
        ) : (
          <MarkdownEditor value={item.content} />
        ))}
      {item.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {item.tags.map((tag) => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

interface ItemDrawerProps {
  id: string;
  title: string;
  typeKey: string;
  // Opened from elsewhere, e.g. the search palette: starts open, has no title button, and
  // reports when it closes.
  standalone?: boolean;
  onClose?: () => void;
}

// The item title as a button; opens the item in a side drawer where it can be viewed and edited.
export function ItemDrawer({
  id,
  title,
  typeKey,
  standalone = false,
  onClose,
}: ItemDrawerProps) {
  const [open, setOpen] = useState(standalone);
  const [editing, setEditing] = useState(false);
  const [item, setItem] = useState<ItemDetail | null>(null);
  const [isPro, setIsPro] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { icon: Icon, text } = getTypeStyleByKey(typeKey);

  const load = useCallback(async () => {
    const result = await getItem(id);
    setItem(result.item ?? null);
    setIsPro(result.isPro ?? false);
    setError(result.error ?? null);
  }, [id]);

  // Opened from elsewhere: nothing calls handleOpenChange, so load on mount.
  useEffect(() => {
    if (!standalone) return;
    let current = true;
    void getItem(id).then((result) => {
      if (!current) return;
      setItem(result.item ?? null);
      setIsPro(result.isPro ?? false);
      setError(result.error ?? null);
    });
    return () => {
      current = false;
    };
  }, [standalone, id]);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) onClose?.();
    if (next) {
      setEditing(false);
      setItem(null);
      setError(null);
      void load();
    }
  }

  const handleSaved = useCallback(() => {
    setEditing(false);
    // Cleared so the old content isn't shown while the saved version loads.
    setItem(null);
    setError(null);
    void load();
  }, [load]);

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      {!standalone && (
        <SheetTrigger
          render={
            <button
              type="button"
              className="flex min-w-0 cursor-pointer items-center gap-2 text-left hover:underline"
            />
          }
        >
          <Icon className={cn("size-4 shrink-0", text)} />
          <span className="truncate">{title}</span>
        </SheetTrigger>
      )}
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-xl">
        <SheetHeader className="pr-12">
          <SheetTitle>{item?.title ?? title}</SheetTitle>
          <SheetDescription className="capitalize">{typeKey}</SheetDescription>
        </SheetHeader>
        <div className="min-w-0 p-4 pt-0">
          {error && <Notice variant="error">{error}</Notice>}
          {!item && !error && (
            <p className="text-muted-foreground">Loading...</p>
          )}
          {item && editing && (
            <ItemForm
              key={item.id}
              item={item}
              canUseAi={isPro}
              onSaved={handleSaved}
            />
          )}
          {item && !editing && (
            <div className="flex flex-col gap-4">
              {(CREATABLE_TYPE_KEYS as readonly string[]).includes(
                item.typeKey,
              ) && (
                <div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditing(true)}
                  >
                    <Pencil data-icon="inline-start" />
                    Edit
                  </Button>
                </div>
              )}
              <ItemView item={item} isPro={isPro} />
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
