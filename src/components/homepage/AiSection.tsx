import { CheckList } from "@/components/homepage/CheckList";
import { FadeIn } from "@/components/homepage/FadeIn";
import { AI_FEATURES, AI_TAGS } from "@/lib/homepage";
import { getTypeStyleByKey } from "@/lib/item-types";
import { cn } from "@/lib/utils";

const promptStyle = getTypeStyleByKey("prompt");

const DOTS = ["bg-red-500", "bg-amber-500", "bg-emerald-500"];

const K = "text-purple-400";
const S = "text-green-300";
const F = "text-blue-400";
const N = "text-amber-400";

function EditorMockup() {
  return (
    <div
      role="img"
      aria-label="Code editor mockup"
      className="overflow-hidden rounded-xl border bg-black/30"
    >
      <div className="flex items-center gap-1.5 border-b px-3.5 py-3">
        {DOTS.map((dot) => (
          <span key={dot} className={cn("size-2.5 rounded-full", dot)} />
        ))}
        <span className="ml-2.5 text-xs text-muted-foreground">useDebounce.ts</span>
      </div>
      <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-[1.7]">
        <code>
          <span className={K}>import</span> {"{ useEffect, useState }"} <span className={K}>from</span>{" "}
          <span className={S}>&quot;react&quot;</span>;{"\n\n"}
          <span className={K}>export function</span> <span className={F}>useDebounce</span>
          {"<T>(value: T, delay = "}
          <span className={N}>300</span>
          {") {\n  "}
          <span className={K}>const</span> {"[debounced, setDebounced] = "}
          <span className={F}>useState</span>
          {"(value);\n\n  "}
          <span className={F}>useEffect</span>
          {"(() => {\n    "}
          <span className={K}>const</span> {"id = "}
          <span className={F}>setTimeout</span>
          {"(() => "}
          <span className={F}>setDebounced</span>
          {"(value), delay);\n    "}
          <span className={K}>return</span> {"() => "}
          <span className={F}>clearTimeout</span>
          {"(id);\n  }, [value, delay]);\n\n  "}
          <span className={K}>return</span> {"debounced;\n}"}
        </code>
      </pre>
      <div className="flex flex-wrap items-center gap-2 border-t bg-card px-5 py-3.5">
        <span className="mr-1 text-xs text-muted-foreground">AI Generated Tags</span>
        {AI_TAGS.map((tag) => (
          <span
            key={tag}
            className={cn("rounded-full border border-current/40 bg-current/10 px-2.5 py-0.5 text-xs", promptStyle.text)}
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}

export function AiSection() {
  return (
    <section className="border-b bg-card py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 md:grid-cols-2">
        <FadeIn>
          <span
            className={cn(
              "mb-4 inline-block rounded-full bg-current/15 px-3 py-1 text-[13px] font-semibold",
              promptStyle.text,
            )}
          >
            Pro Feature
          </span>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Let AI do the filing</h2>
          <p className="mt-4 mb-6 text-[17px] text-muted-foreground">
            Paste it in and DevStash handles the boring parts, so your stash stays tidy without any
            effort.
          </p>
          <CheckList items={AI_FEATURES} />
        </FadeIn>
        <FadeIn>
          <EditorMockup />
        </FadeIn>
      </div>
    </section>
  );
}
