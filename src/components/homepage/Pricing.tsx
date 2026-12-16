import { FadeIn } from "@/components/homepage/FadeIn";
import { PricingToggle } from "@/components/homepage/PricingToggle";
import { SectionHeading } from "@/components/homepage/SectionHeading";

export function Pricing() {
  return (
    <section id="pricing" className="py-24">
      <div className="mx-auto max-w-6xl px-6 text-center">
        <FadeIn>
          <SectionHeading
            title="Simple pricing"
            description="Start free. Upgrade when your stash outgrows it."
            className="mb-0"
          />
        </FadeIn>
        <PricingToggle />
      </div>
    </section>
  );
}
