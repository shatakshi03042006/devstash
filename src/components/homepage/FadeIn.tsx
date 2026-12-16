"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

// Fades its children in when they scroll into view. Content is visible by
// default, so nothing is hidden without JavaScript or with reduced motion.
export function FadeIn({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    if (el.getBoundingClientRect().top < window.innerHeight) return;

    el.dataset.fade = "hidden";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.fade = "visible";
        observer.disconnect();
      },
      { threshold: 0.12 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        "transition-[opacity,transform] duration-700 ease-out data-[fade=hidden]:translate-y-6 data-[fade=hidden]:opacity-0",
        className,
      )}
    >
      {children}
    </div>
  );
}
