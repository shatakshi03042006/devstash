import { Layers } from "lucide-react";
import { Suspense } from "react";

import { SidebarCollections } from "@/components/dashboard/SidebarCollections";
import { SidebarTypes } from "@/components/dashboard/SidebarTypes";
import { SidebarUser } from "@/components/dashboard/SidebarUser";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";

export function AppSidebar() {
  return (
    <Sidebar>
      <SidebarHeader className="h-14 flex-row items-center gap-2.5 border-b px-4">
        <div className="flex size-8 items-center justify-center rounded-lg bg-linear-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/30">
          <Layers className="size-4" />
        </div>
        <span className="text-base font-bold tracking-tight">DevStash</span>
      </SidebarHeader>
      <SidebarContent>
        <Suspense fallback={<Skeleton className="m-2 h-56" />}>
          <SidebarTypes />
        </Suspense>
        <SidebarSeparator className="mx-0" />
        <Suspense fallback={<Skeleton className="m-2 h-56" />}>
          <SidebarCollections />
        </Suspense>
      </SidebarContent>
      <SidebarFooter className="border-t">
        <Suspense fallback={<Skeleton className="h-10" />}>
          <SidebarUser />
        </Suspense>
      </SidebarFooter>
    </Sidebar>
  );
}
