import { CtaButton } from "@/components/homepage/CtaButton";
import { FadeIn } from "@/components/homepage/FadeIn";
import { REGISTER_HREF } from "@/lib/homepage";

export function CtaSection() {
  return (
    <section className="bg-[radial-gradient(50%_80%_at_50%_100%,rgb(59_130_246/0.2),transparent_70%)] py-24 text-center">
      <FadeIn className="mx-auto max-w-6xl px-6">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Ready to Organize Your Knowledge?</h2>
        <p className="mt-3 mb-7 text-muted-foreground">
          Join developers who stopped searching and started shipping.
        </p>
        <CtaButton href={REGISTER_HREF} size="lg">
          Get Started Free
        </CtaButton>
      </FadeIn>
    </section>
  );
}
