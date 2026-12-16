import { CircleAlert, CircleCheck } from "lucide-react";

import { cn } from "@/lib/utils";

interface NoticeProps {
  variant: "error" | "success";
  children: React.ReactNode;
  className?: string;
}

// Inline message for form errors and confirmations. Errors are announced at once, successes politely.
export function Notice({ variant, children, className }: NoticeProps) {
  const Icon = variant === "error" ? CircleAlert : CircleCheck;

  return (
    <p
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2 rounded-lg border px-3 py-2 text-sm",
        variant === "error"
          ? "border-destructive/30 bg-destructive/10 text-destructive"
          : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
        className,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}
