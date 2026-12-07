import { Layers, Plus, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function TopBar() {
  return (
    <header className="flex h-14 shrink-0 items-center border-b">
      <div className="flex items-center gap-2 px-4 md:w-64">
        <div className="flex size-8 items-center justify-center rounded-lg bg-linear-to-br from-blue-500 to-purple-600 text-white">
          <Layers className="size-4" />
        </div>
        <span className="hidden font-semibold md:inline">DevStash</span>
      </div>
      <div className="flex flex-1 items-center justify-between gap-3 pr-4 md:pl-4">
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
        <Button>
          <Plus data-icon="inline-start" />
          New Item
        </Button>
      </div>
    </header>
  );
}
