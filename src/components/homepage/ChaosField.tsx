"use client";

import { useEffect, useRef } from "react";

import { ChaosIcon } from "@/components/homepage/ChaosIcon";
import { capSpeed, CHAOS_ICONS, clamp } from "@/lib/homepage";

const SIZE = 72;
const REPEL_RADIUS = 90;
const REPEL_FORCE = 0.1;
const MAX_SPEED = 1.8;

// Icons drift around, bounce off the walls, pulse and gently flee from the cursor.
export function ChaosField() {
  const containerRef = useRef<HTMLDivElement>(null);
  const iconRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = container.clientWidth;
    let height = container.clientHeight;
    const mouse = { x: -9999, y: -9999 };

    const bodies = CHAOS_ICONS.map((_, index) => ({
      el: iconRefs.current[index],
      x: Math.random() * Math.max(1, width - SIZE),
      y: Math.random() * Math.max(1, height - SIZE),
      vx: (Math.random() - 0.5) * 2.4,
      vy: (Math.random() - 0.5) * 2.4,
      angle: Math.random() * 360,
      spin: (Math.random() - 0.5) * 1.2,
      phase: Math.random() * Math.PI * 2,
    }));

    function render(body: (typeof bodies)[number], time: number) {
      if (!body.el) return;
      const scale = 1 + Math.sin(time / 600 + body.phase) * 0.08;
      body.el.style.transform = `translate(${body.x.toFixed(1)}px, ${body.y.toFixed(1)}px) rotate(${body.angle.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
    }

    let frame = 0;
    function step(time: number) {
      for (const body of bodies) {
        const dx = body.x + SIZE / 2 - mouse.x;
        const dy = body.y + SIZE / 2 - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < REPEL_RADIUS && dist > 0) {
          const push = ((REPEL_RADIUS - dist) / REPEL_RADIUS) * REPEL_FORCE;
          body.vx += (dx / dist) * push;
          body.vy += (dy / dist) * push;
        }

        body.vx += (Math.random() - 0.5) * 0.08;
        body.vy += (Math.random() - 0.5) * 0.08;
        [body.vx, body.vy] = capSpeed(body.vx, body.vy, MAX_SPEED);

        body.x += body.vx;
        body.y += body.vy;
        body.angle += body.spin;

        const maxX = Math.max(0, width - SIZE);
        const maxY = Math.max(0, height - SIZE);
        if (body.x < 0 || body.x > maxX) {
          body.vx = body.x < 0 ? Math.abs(body.vx) : -Math.abs(body.vx);
          body.x = clamp(body.x, 0, maxX);
        }
        if (body.y < 0 || body.y > maxY) {
          body.vy = body.y < 0 ? Math.abs(body.vy) : -Math.abs(body.vy);
          body.y = clamp(body.y, 0, maxY);
        }

        render(body, time);
      }
      frame = requestAnimationFrame(step);
    }

    function onMove(event: MouseEvent) {
      const rect = container!.getBoundingClientRect();
      mouse.x = event.clientX - rect.left;
      mouse.y = event.clientY - rect.top;
    }
    function onLeave() {
      mouse.x = mouse.y = -9999;
    }
    function onResize() {
      width = container!.clientWidth;
      height = container!.clientHeight;
    }

    if (reduceMotion) {
      bodies.forEach((body) => render(body, 0));
      return;
    }

    container.addEventListener("mousemove", onMove);
    container.addEventListener("mouseleave", onLeave);
    window.addEventListener("resize", onResize);
    frame = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(frame);
      container.removeEventListener("mousemove", onMove);
      container.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="relative h-85 overflow-hidden rounded-lg bg-[repeating-linear-gradient(135deg,transparent_0_12px,rgb(255_255_255/0.015)_12px_24px)]"
    >
      {CHAOS_ICONS.map((icon, index) => (
        <div
          key={icon.name}
          ref={(el) => {
            iconRefs.current[index] = el;
          }}
          title={icon.title}
          className="absolute top-0 left-0 grid size-18 place-items-center rounded-2xl border bg-muted text-muted-foreground will-change-transform"
        >
          <ChaosIcon name={icon.name} />
        </div>
      ))}
    </div>
  );
}
