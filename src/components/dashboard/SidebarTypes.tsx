import Link from "next/link";

import { SidebarSection } from "@/components/dashboard/SidebarSection";
import {
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { getTypeStyle } from "@/lib/item-types";
import { itemTypes } from "@/lib/mock-data";

export function SidebarTypes() {
  return (
    <SidebarSection title="Types">
      <SidebarMenu>
        {itemTypes.map((type) => {
          const { icon: Icon, text } = getTypeStyle(type.id);
          return (
            <SidebarMenuItem key={type.id}>
              <SidebarMenuButton render={<Link href={`/items/${type.key}s`} />}>
                <Icon className={text} />
                <span>{type.name}</span>
              </SidebarMenuButton>
              <SidebarMenuBadge>{type.itemCount}</SidebarMenuBadge>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarSection>
  );
}
