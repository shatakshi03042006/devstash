import Link from "next/link";

import { SidebarSection } from "@/components/dashboard/SidebarSection";
import {
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { getSystemItemTypes } from "@/lib/db/items";
import { getTypeStyleByKey } from "@/lib/item-types";

export async function SidebarTypes() {
  const itemTypes = await getSystemItemTypes();

  return (
    <SidebarSection title="Types">
      <SidebarMenu>
        {itemTypes.map((type) => {
          const { icon: Icon, text } = getTypeStyleByKey(type.key);
          return (
            <SidebarMenuItem key={type.id}>
              <SidebarMenuButton render={<Link href={`/items/${type.key}s`} />}>
                <Icon className={text} />
                <span className="capitalize">{type.name}s</span>
              </SidebarMenuButton>
              <SidebarMenuBadge>{type.itemCount}</SidebarMenuBadge>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarSection>
  );
}
