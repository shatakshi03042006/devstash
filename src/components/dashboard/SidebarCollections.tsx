import { FolderOpen, Star } from "lucide-react";

import { SidebarLink } from "@/components/dashboard/SidebarLink";
import { SidebarSection } from "@/components/dashboard/SidebarSection";
import {
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  getSidebarCollections,
  type DashboardCollection,
} from "@/lib/db/collections";
import { getTypeStyleByKey } from "@/lib/item-types";
import { cn } from "@/lib/utils";

interface CollectionListProps {
  label: string;
  list: DashboardCollection[];
}

function TypeDot({ typeKey }: { typeKey: string }) {
  return (
    <span className="flex size-4 shrink-0 items-center justify-center">
      <span
        className={cn("size-2.5 rounded-full", getTypeStyleByKey(typeKey).dot)}
      />
    </span>
  );
}

function CollectionList({ label, list }: CollectionListProps) {
  if (list.length === 0) return null;

  return (
    <>
      <p className="px-2 pt-2 pb-1 text-xs text-muted-foreground uppercase">
        {label}
      </p>
      <SidebarMenu>
        {list.map((collection) => (
          <SidebarMenuItem key={collection.id}>
            <SidebarLink href={`/collections/${collection.id}`}>
              {collection.isFavorite ? (
                <FolderOpen className="text-muted-foreground" />
              ) : (
                <TypeDot typeKey={collection.typeKeys[0] ?? "file"} />
              )}
              <span>{collection.name}</span>
            </SidebarLink>
            <SidebarMenuBadge>
              {collection.isFavorite ? (
                <Star
                  aria-label="Favorite"
                  className="size-4 fill-yellow-500 text-yellow-500"
                />
              ) : (
                collection.itemCount
              )}
            </SidebarMenuBadge>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </>
  );
}

export async function SidebarCollections() {
  const { favorites, recent } = await getSidebarCollections();

  return (
    <SidebarSection title="Collections">
      <CollectionList label="Favorites" list={favorites} />
      <CollectionList label="Recent" list={recent} />
      <SidebarMenu className="pt-2">
        <SidebarMenuItem>
          <SidebarLink href="/collections" className="text-muted-foreground">
            <span>View all collections</span>
          </SidebarLink>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarSection>
  );
}
