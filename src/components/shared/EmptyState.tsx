import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  iconClassName?: string;
  children?: React.ReactNode;
}

// Shown when a list has nothing in it yet: what is missing and, when there is one, what to do next.
export function EmptyState({ icon: Icon, title, description, iconClassName, children }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-card/40 px-6 py-14 text-center">
      <div className={cn("grid size-12 place-items-center rounded-2xl bg-current/15", iconClassName ?? "text-blue-400")}>
        <Icon className="size-6" />
      </div>
      <div>
        <p className="font-semibold">{title}</p>
        {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </div>
  );
}
