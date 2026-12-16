"use client";

import { useState } from "react";

import { CheckList } from "@/components/homepage/CheckList";
import { CtaButton } from "@/components/homepage/CtaButton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FadeIn } from "@/components/homepage/FadeIn";
import Link from "next/link";
import { BILLING_OPTIONS, getProPrice, PLANS } from "@/lib/homepage";
import type { Billing } from "@/lib/homepage";
import { cn } from "@/lib/utils";

// Billing toggle plus plan cards; only the Pro price depends on the toggle.
export function PricingToggle() {
  const [billing, setBilling] = useState<Billing>("monthly");
  const proPrice = getProPrice(billing);

  return (
    <>
      <div
        role="group"
        aria-label="Billing period"
        className="mt-6 inline-flex rounded-lg border bg-card p-1"
      >
        {BILLING_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={billing === option.value}
            onClick={() => setBilling(option.value)}
            className={cn(
              "cursor-pointer rounded-md px-4 py-2 text-sm transition-colors",
              billing === option.value ? "bg-blue-500 text-white" : "text-muted-foreground",
            )}
          >
            {option.label}
            {option.badge && (
              <small
                className={cn(
                  "ml-1 text-[11px]",
                  billing === option.value ? "text-emerald-100" : "text-emerald-500",
                )}
              >
                {option.badge}
              </small>
            )}
          </button>
        ))}
      </div>

      <div className="mx-auto mt-12 grid max-w-3xl gap-6 text-left md:grid-cols-2">
        {PLANS.map((plan) => {
          const pro = plan.highlighted;
          return (
            <FadeIn key={plan.name} className="h-full">
              <Card
                className={cn(
                  "relative h-full gap-5 p-7 text-base",
                  pro && "ring-2 ring-blue-500 shadow-[0_20px_60px_-20px] shadow-blue-500/50",
                )}
              >
                {pro && (
                  <span className="absolute -top-px left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-linear-to-br from-blue-500 to-blue-600 px-3.5 py-0.5 text-xs font-semibold whitespace-nowrap text-white">
                    Most Popular
                  </span>
                )}
                <h3 className="text-lg font-semibold">{plan.name}</h3>
                <div>
                  <p className="flex items-baseline gap-1">
                    <span className="text-5xl font-extrabold">{pro ? proPrice.amount : "$0"}</span>
                    <span className="text-muted-foreground">{pro ? proPrice.per : "/forever"}</span>
                  </p>
                  {pro && <p className="mt-1 text-sm text-muted-foreground">{proPrice.note}</p>}
                </div>
                <CheckList items={plan.features} className="flex-1" />
                {pro ? (
                  <CtaButton href={plan.href} size="lg" className="w-full">
                    {plan.cta}
                  </CtaButton>
                ) : (
                  <Button
                    variant="outline"
                    nativeButton={false}
                    render={<Link href={plan.href} />}
                    className="h-11 w-full text-base"
                  >
                    {plan.cta}
                  </Button>
                )}
              </Card>
            </FadeIn>
          );
        })}
      </div>
    </>
  );
}
