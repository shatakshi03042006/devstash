"use client";

import { FolderOpen, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { ItemDrawer } from "@/components/items/ItemDrawer";
import {
  CommandDialog,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import type { SearchCollection, SearchItem } from "@/lib/db/search";
import { getTypeStyleByKey } from "@/lib/item-types";
import { cn } from "@/lib/utils";

interface SearchPaletteProps {
  items: SearchItem[];
  collections: SearchCollection[];
}

export function SearchPalette({ items, collections }: SearchPaletteProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<SearchItem | null>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((current) => !current);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="relative flex h-8 w-full max-w-md items-center rounded-lg border border-input bg-transparent pr-12 pl-9 text-left text-sm text-muted-foreground outline-none transition-colors hover:bg-muted/50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
      >
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <span className="truncate">Search items...</span>
        <kbd className="pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 rounded border bg-muted px-1.5 text-xs sm:inline">
          ⌘K
        </kbd>
        <span className="sr-only">Open search (Command K or Control K)</span>
      </button>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Search"
        description="Search your items and collections."
        className="sm:max-w-xl"
      >
        <Command>
          <CommandInput placeholder="Search items and collections... (⌘K)" />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            {items.length > 0 && (
              <CommandGroup heading="Items">
                {items.map((item) => {
                  const { icon: Icon, text } = getTypeStyleByKey(item.typeKey);
                  return (
                    <CommandItem
                      key={item.id}
                      // The id keeps values unique when titles repeat.
                      value={`${item.title} ${item.id}`}
                      keywords={[item.typeKey, item.preview]}
                      onSelect={() => {
                        setOpen(false);
                        setSelected(item);
                      }}
                    >
                      <Icon className={cn("size-4", text)} />
                      <span className="shrink-0">{item.title}</span>
                      {item.preview && (
                        <span className="min-w-0 truncate text-xs text-muted-foreground">
                          {item.preview}
                        </span>
                      )}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            )}
            {collections.length > 0 && (
              <CommandGroup heading="Collections">
                {collections.map((collection) => (
                  <CommandItem
                    key={collection.id}
                    value={`${collection.name} ${collection.id}`}
                    onSelect={() => go(`/collections/${collection.id}`)}
                  >
                    <FolderOpen className="text-muted-foreground" />
                    <span className="truncate">{collection.name}</span>
                    <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                      {collection.itemCount}{" "}
                      {collection.itemCount === 1 ? "item" : "items"}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </CommandDialog>

      {selected && (
        <ItemDrawer
          key={selected.id}
          id={selected.id}
          title={selected.title}
          typeKey={selected.typeKey}
          standalone
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}
