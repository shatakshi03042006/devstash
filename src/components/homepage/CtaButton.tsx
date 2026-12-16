import Link from "next/link";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CtaButtonProps {
  href: string;
  children: React.ReactNode;
  size?: "default" | "lg";
  className?: string;
}

// Blue gradient link button used for every sign-up call to action.
export function CtaButton({ href, children, size = "default", className }: CtaButtonProps) {
  return (
    <Button
      nativeButton={false}
      render={<Link href={href} />}
      className={cn(
        "bg-linear-to-br from-blue-500 to-blue-600 text-white hover:-translate-y-px hover:brightness-110",
        size === "lg" && "h-11 px-6 text-base",
        className,
      )}
    >
      {children}
    </Button>
  );
}
