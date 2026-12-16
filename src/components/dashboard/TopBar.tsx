import { Search } from "lucide-react";
import { Suspense } from "react";

import { GlobalSearch } from "@/components/dashboard/GlobalSearch";
import { NewCollectionButton } from "@/components/collections/NewCollectionButton";
import { NewItemControl } from "@/components/items/NewItemControl";
import { NewItemButton } from "@/components/items/NewItemButton";
import { SidebarTrigger } from "@/components/ui/sidebar";

// Shown while the search data loads, so the bar doesn't jump.
function SearchFallback() {
  return (
    <div className="relative flex h-8 w-full max-w-md items-center rounded-lg border border-input pl-9 text-sm text-muted-foreground dark:bg-input/30">
      <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2" />
      Search items...
    </div>
  );
}

export function TopBar() {
  return (
    <header className="flex h-14 shrink-0 items-center border-b bg-background/60 backdrop-blur-md">
      <SidebarTrigger className="mx-3" />
      <div className="flex flex-1 items-center justify-between gap-3 pr-4">
        <Suspense fallback={<SearchFallback />}>
          <GlobalSearch />
        </Suspense>
        <div className="flex shrink-0 items-center gap-2">
          <NewCollectionButton />
          <Suspense fallback={<NewItemButton />}>
            <NewItemControl />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
