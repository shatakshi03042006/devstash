import Link from "next/link";

import { CopyrightYear } from "@/components/homepage/CopyrightYear";
import { Logo } from "@/components/homepage/Logo";
import { FOOTER_COLUMNS } from "@/lib/homepage";

export function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-10 px-6 pt-14 pb-8 md:flex-row">
        <div>
          <Logo />
          <p className="mt-3 text-sm text-muted-foreground">Your developer knowledge, in one place.</p>
        </div>
        <div className="flex gap-8 sm:gap-16">
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title} className="flex flex-col gap-2">
              <h4 className="mb-1 text-sm font-semibold">{column.title}</h4>
              {column.links.map((link) => {
                const className = "text-sm text-muted-foreground hover:text-foreground";
                return link.href.startsWith("#") ? (
                  <a key={link.label} href={link.href} className={className}>
                    {link.label}
                  </a>
                ) : (
                  <Link key={link.label} href={link.href} className={className}>
                    {link.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="mx-auto max-w-6xl border-t px-6 pt-5 pb-7 text-[13px] text-muted-foreground">
        &copy; <CopyrightYear /> DevStash. All rights reserved.
      </div>
    </footer>
  );
}
