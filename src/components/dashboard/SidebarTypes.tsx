import { Code, File, Image, Link as LinkIcon, Sparkles, StickyNote, Terminal } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";

import { SidebarSection } from "@/components/dashboard/SidebarSection";
import {
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { itemTypes } from "@/lib/mock-data";

const TYPE_ICONS: Record<string, { icon: LucideIcon; className: string }> = {
  snippet: { icon: Code, className: "text-blue-500" },
  prompt: { icon: Sparkles, className: "text-violet-500" },
  command: { icon: Terminal, className: "text-orange-500" },
  note: { icon: StickyNote, className: "text-yellow-500" },
  file: { icon: File, className: "text-gray-500" },
  image: { icon: Image, className: "text-pink-500" },
  link: { icon: LinkIcon, className: "text-emerald-500" },
};

export function SidebarTypes() {
  return (
    <SidebarSection title="Types">
      <SidebarMenu>
        {itemTypes.map((type) => {
          const { icon: Icon, className } = TYPE_ICONS[type.key];
          return (
            <SidebarMenuItem key={type.id}>
              <SidebarMenuButton render={<Link href={`/items/${type.key}s`} />}>
                <Icon className={className} />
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
