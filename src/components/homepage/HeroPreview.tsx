import { getTypeStyleByKey } from "@/lib/item-types";
import { PREVIEW_NAV, PREVIEW_SECTIONS } from "@/lib/homepage";
import { cn } from "@/lib/utils";

// Static miniature of the dashboard shown in the "with DevStash" panel.
export function HeroPreview() {
  return (
    <div aria-hidden="true" className="grid gap-2.5 sm:grid-cols-[110px_1fr]">
      <div className="flex flex-row flex-wrap gap-1 rounded-lg bg-muted p-2 sm:flex-col sm:flex-nowrap">
        {PREVIEW_NAV.map((item, index) => (
          <span
            key={item.typeKey}
            className={cn(
              "flex items-center gap-2 rounded-md px-2 py-1.5 text-xs text-muted-foreground",
              index === 0 && "bg-white/5 text-foreground",
            )}
          >
            <i className={cn("size-2 rounded-full", getTypeStyleByKey(item.typeKey).dot)} />
            {item.label}
          </span>
        ))}
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <div className="rounded-md border bg-muted px-2.5 py-1.5 text-[11px] text-muted-foreground">
          Search your stash... Ctrl+K
        </div>
        {PREVIEW_SECTIONS.map((section) => (
          <div key={section.heading} className="flex flex-col gap-2">
            <div className="mt-0.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              {section.heading}
            </div>
            <div className="grid auto-rows-16 grid-cols-2 gap-2.5">
              {section.cards.map((card) => (
                <div
                  key={card.title}
                  className={cn(
                    "flex flex-col justify-center gap-1 rounded-lg border border-t-[3px] border-t-current bg-muted p-2.5 text-xs",
                    getTypeStyleByKey(card.typeKey).text,
                  )}
                >
                  <b className="font-semibold text-foreground">{card.title}</b>
                  <span className="text-[11px] text-muted-foreground">{card.meta}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
