"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { SidebarMenuButton } from "@/components/ui/sidebar";

interface SidebarLinkProps {
  href: string;
  className?: string;
  children: ReactNode;
}

// A sidebar entry that is highlighted, and marked for screen readers, on its own page.
export function SidebarLink({ href, className, children }: SidebarLinkProps) {
  const pathname = usePathname();
  const active = pathname === href;

  return (
    <SidebarMenuButton
      isActive={active}
      className={className}
      render={<Link href={href} aria-current={active ? "page" : undefined} />}
    >
      {children}
    </SidebarMenuButton>
  );
}
