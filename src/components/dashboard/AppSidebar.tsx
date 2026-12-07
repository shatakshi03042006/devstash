import { Layers } from "lucide-react";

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

export function AppSidebar() {
  return (
    <Sidebar>
      <SidebarHeader className="h-14 flex-row items-center border-b px-4">
        <div className="flex size-8 items-center justify-center rounded-lg bg-linear-to-br from-blue-500 to-purple-600 text-white">
          <Layers className="size-4" />
        </div>
        <span className="font-semibold">DevStash</span>
      </SidebarHeader>
      <SidebarContent>
        <SidebarTypes />
        <SidebarSeparator className="mx-0" />
        <SidebarCollections />
      </SidebarContent>
      <SidebarFooter className="border-t">
        <SidebarUser />
      </SidebarFooter>
    </Sidebar>
  );
}
