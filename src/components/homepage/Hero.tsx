import { ArrowRight } from "lucide-react";

import { ChaosField } from "@/components/homepage/ChaosField";
import { CtaButton } from "@/components/homepage/CtaButton";
import { FadeIn } from "@/components/homepage/FadeIn";
import { HeroPreview } from "@/components/homepage/HeroPreview";
import { Button } from "@/components/ui/button";
import { REGISTER_HREF } from "@/lib/homepage";

function Panel({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="relative w-full rounded-2xl border bg-card px-4 pt-11 pb-4">
      <span className="absolute top-3.5 left-4.5 text-[13px] font-medium text-muted-foreground">
        {label}
      </span>
      {children}
    </div>
  );
}

export function Hero() {
  return (
    <section className="bg-[radial-gradient(60%_50%_at_50%_0%,rgb(59_130_246/0.18),transparent_70%)] pt-35 pb-20">
      <div className="mx-auto max-w-6xl px-6">
        <FadeIn className="mx-auto mb-14 max-w-3xl text-center">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            Stop Losing Your{" "}
            <span className="bg-linear-to-r from-blue-500 to-blue-300 bg-clip-text text-transparent">
              Developer Knowledge
            </span>
          </h1>
          <p className="mt-5 text-lg text-muted-foreground">
            Your snippets are in one app, your prompts in another, and that one command lives in a
            terminal tab you closed last week. DevStash puts it all in one fast, searchable place.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <CtaButton href={REGISTER_HREF} size="lg">
              Get Started Free
            </CtaButton>
            <Button variant="outline" nativeButton={false} render={<a href="#features" />} className="h-11 px-6 text-base">
              See Features
            </Button>
          </div>
        </FadeIn>

        <FadeIn className="grid items-center justify-items-center gap-6 min-[900px]:grid-cols-[1fr_auto_1fr]">
          <Panel label="Your knowledge today...">
            <ChaosField />
          </Panel>
          <ArrowRight
            aria-hidden="true"
            strokeWidth={3}
            className="size-14 rotate-90 animate-pulse text-blue-500 min-[900px]:rotate-0"
          />
          <Panel label="...with DevStash">
            <HeroPreview />
          </Panel>
        </FadeIn>
      </div>
    </section>
  );
}
