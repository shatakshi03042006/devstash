import { FadeIn } from "@/components/homepage/FadeIn";
import { SectionHeading } from "@/components/homepage/SectionHeading";
import { Card } from "@/components/ui/card";
import { FEATURES } from "@/lib/homepage";
import { getTypeStyleByKey } from "@/lib/item-types";
import { cn } from "@/lib/utils";

export function Features() {
  return (
    <section id="features" className="border-y bg-muted/30 py-24">
      <div className="mx-auto max-w-6xl px-6">
        <FadeIn>
          <SectionHeading
            title="Everything a developer needs, in one place"
            description="Seven item types, one search box, no more digging through old tabs."
          />
        </FadeIn>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const style = getTypeStyleByKey(feature.typeKey);
            const Icon = feature.icon ?? style.icon;
            return (
              <FadeIn key={feature.title} className="h-full">
                <Card
                  className={cn(
                    "relative h-full gap-0 p-7 transition-transform duration-200 hover:-translate-y-1",
                    style.text,
                  )}
                >
                  <span className="absolute inset-x-0 top-0 h-[3px] bg-current" />
                  <div className="mb-4 grid size-11 place-items-center rounded-lg bg-current/15">
                    <Icon className="size-5.5" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">{feature.title}</h3>
                  <p className="mt-2 text-[15px] text-muted-foreground">{feature.description}</p>
                </Card>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}
