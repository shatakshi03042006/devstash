import { FolderOpen, Star } from "lucide-react";

import { SidebarSection } from "@/components/dashboard/SidebarSection";
import {
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { recentCollections } from "@/lib/collections";
import { collections } from "@/lib/mock-data";

const favorites = collections.filter((collection) => collection.isFavorite);
const recent = recentCollections.filter((collection) => !collection.isFavorite);

interface CollectionListProps {
  label: string;
  list: typeof collections;
}

function CollectionList({ label, list }: CollectionListProps) {
  return (
    <>
      <p className="px-2 pt-2 pb-1 text-xs text-muted-foreground uppercase">{label}</p>
      <SidebarMenu>
        {list.map((collection) => (
          <SidebarMenuItem key={collection.id}>
            <SidebarMenuButton>
              <FolderOpen className="text-muted-foreground" />
              <span>{collection.name}</span>
            </SidebarMenuButton>
            <SidebarMenuBadge>
              {collection.isFavorite ? (
                <Star aria-label="Favorite" className="size-4 fill-yellow-500 text-yellow-500" />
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

export function SidebarCollections() {
  return (
    <SidebarSection title="Collections">
      <CollectionList label="Favorites" list={favorites} />
      <CollectionList label="Recent" list={recent} />
    </SidebarSection>
  );
}
