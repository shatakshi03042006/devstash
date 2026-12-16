"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Logo } from "@/components/homepage/Logo";
import { CtaButton } from "@/components/homepage/CtaButton";
import { Button } from "@/components/ui/button";
import { NAV_LINKS, REGISTER_HREF, SIGN_IN_HREF } from "@/lib/homepage";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <nav
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b backdrop-blur-md transition-colors duration-300",
        scrolled ? "border-border bg-background/90" : "border-transparent bg-background/35",
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-6">
        <Logo />
        <div className="hidden gap-7 text-sm text-muted-foreground md:flex">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="hover:text-foreground">
              {link.label}
            </a>
          ))}
        </div>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            nativeButton={false}
            render={<Link href={SIGN_IN_HREF} />}
            className="hidden text-muted-foreground sm:inline-flex"
          >
            Sign In
          </Button>
          <CtaButton href={REGISTER_HREF}>Get Started</CtaButton>
        </div>
      </div>
    </nav>
  );
}
