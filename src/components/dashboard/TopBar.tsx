import { Search } from "lucide-react";

import { NewCollectionButton } from "@/components/collections/NewCollectionButton";
import { NewItemButton } from "@/components/items/NewItemButton";
import { Input } from "@/components/ui/input";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function TopBar() {
  return (
    <header className="flex h-14 shrink-0 items-center border-b">
      <SidebarTrigger className="mx-3" />
      <div className="flex flex-1 items-center justify-between gap-3 pr-4">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search items..."
            aria-label="Search items"
            className="pr-12 pl-9"
          />
          <kbd className="pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 rounded border bg-muted px-1.5 text-xs text-muted-foreground sm:inline">
            ⌘K
          </kbd>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <NewCollectionButton />
          <NewItemButton />
        </div>
      </div>
    </header>
  );
}
