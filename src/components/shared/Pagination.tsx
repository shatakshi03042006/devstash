import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { getPageNumbers } from "@/lib/pagination";
import { cn } from "@/lib/utils";

interface PaginationProps {
  page: number;
  totalPages: number;
  basePath: string;
}

function pageHref(basePath: string, page: number) {
  return page === 1 ? basePath : `${basePath}?page=${page}`;
}

export function Pagination({ page, totalPages, basePath }: PaginationProps) {
  if (totalPages <= 1) return null;

  const disabledClass = "pointer-events-none opacity-50";

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-1">
      {page > 1 ? (
        <Link
          href={pageHref(basePath, page - 1)}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ChevronLeft /> Previous
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), disabledClass)}
        >
          <ChevronLeft /> Previous
        </span>
      )}

      {getPageNumbers(page, totalPages).map((p, i) =>
        p === null ? (
          <span key={`gap-${i}`} className="px-2 text-muted-foreground">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={pageHref(basePath, p)}
            aria-current={p === page ? "page" : undefined}
            className={buttonVariants({ variant: p === page ? "default" : "ghost", size: "sm" })}
          >
            {p}
          </Link>
        ),
      )}

      {page < totalPages ? (
        <Link
          href={pageHref(basePath, page + 1)}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Next <ChevronRight />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), disabledClass)}
        >
          Next <ChevronRight />
        </span>
      )}
    </nav>
  );
}
