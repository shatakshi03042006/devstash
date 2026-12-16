import { SidebarLink } from "@/components/dashboard/SidebarLink";
import { SidebarSection } from "@/components/dashboard/SidebarSection";
import { Badge } from "@/components/ui/badge";
import {
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { getSystemItemTypes } from "@/lib/db/items";
import { getTypeStyleByKey } from "@/lib/item-types";

const PRO_TYPE_KEYS = ["file", "image"];

export async function SidebarTypes() {
  const itemTypes = await getSystemItemTypes();

  return (
    <SidebarSection title="Types">
      <SidebarMenu>
        {itemTypes.map((type) => {
          const { icon: Icon, text } = getTypeStyleByKey(type.key);
          return (
            <SidebarMenuItem key={type.id}>
              <SidebarLink href={`/items/${type.key}s`}>
                <Icon className={text} />
                <span className="capitalize">{type.name}s</span>
                {PRO_TYPE_KEYS.includes(type.key) && (
                  <Badge
                    variant="outline"
                    className="h-4 px-1.5 text-[10px] text-muted-foreground"
                  >
                    PRO
                  </Badge>
                )}
              </SidebarLink>
              <SidebarMenuBadge>{type.itemCount}</SidebarMenuBadge>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarSection>
  );
}
