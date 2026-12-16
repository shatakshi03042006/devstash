import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  // Classes for the icon tile, usually an item type color such as "text-blue-500".
  iconClassName?: string;
  className?: string;
  children?: React.ReactNode;
}

// Title block shared by every page: gradient icon tile, heading, supporting text, optional actions.
export function PageHeader({ title, description, icon: Icon, iconClassName, className, children }: PageHeaderProps) {
  return (
    <div className={cn("flex items-start justify-between gap-4", className)}>
      <div className="flex min-w-0 items-center gap-3">
        {Icon && (
          <div
            className={cn(
              "grid size-11 shrink-0 place-items-center rounded-xl bg-current/15 ring-1 ring-current/20",
              iconClassName ?? "text-blue-400",
            )}
          >
            <Icon className="size-5" />
          </div>
        )}
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold tracking-tight">{title}</h1>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}
