"use client";

import Editor, { type BeforeMount, type OnMount } from "@monaco-editor/react";
import { Crown, Loader2, Sparkles } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { CopyButton } from "@/components/items/CopyButton";
import { Preview } from "@/components/items/MarkdownEditor";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { toMonacoLanguage } from "@/lib/code-language";

const THEME = "devstash-dark";
const MAX_HEIGHT = 400;
const HEADER_DOTS = ["bg-red-500", "bg-yellow-500", "bg-green-500"];

// Monaco only takes hex colors, so these mirror the dark theme in globals.css.
const defineTheme: BeforeMount = (monaco) => {
  monaco.editor.defineTheme(THEME, {
    base: "vs-dark",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#171717",
      "scrollbarSlider.background": "#ffffff1f",
      "scrollbarSlider.hoverBackground": "#ffffff33",
      "scrollbarSlider.activeBackground": "#ffffff4d",
    },
  });
};

export interface ExplainConfig {
  // Free users get a locked Crown instead of the button.
  isPro: boolean;
  run: () => Promise<{ explanation?: string; error?: string }>;
}

interface CodeEditorProps {
  value: string;
  language?: string;
  // Leave out to show the code read-only.
  onChange?: (value: string) => void;
  label?: string;
  // Adds an AI Explain button and Code/Explain tabs (read-only view only).
  explain?: ExplainConfig;
}

export function CodeEditor({ value, language = "", onChange, label = "Code", explain }: CodeEditorProps) {
  const readOnly = !onChange;
  const [explanation, setExplanation] = useState<string | null>(null);
  const [view, setView] = useState<"code" | "explain">("code");
  const [explaining, startExplaining] = useTransition();

  function handleExplain() {
    if (!explain) return;
    startExplaining(async () => {
      const result = await explain.run();
      if (result.error || !result.explanation) {
        toast.error(result.error ?? "Couldn't generate an explanation.");
        return;
      }
      setExplanation(result.explanation);
      setView("explain");
    });
  }

  const minHeight = readOnly ? 60 : 160;
  const [height, setHeight] = useState(minHeight);

  // Grows with the content up to the maximum, then scrolls.
  const handleMount: OnMount = (editor) => {
    const fit = () => setHeight(Math.min(editor.getContentHeight(), MAX_HEIGHT));
    editor.onDidContentSizeChange(fit);
    fit();
  };

  return (
    <div className="min-w-0 overflow-hidden rounded-lg border bg-card">
      <div className="flex items-center justify-between gap-3 border-b px-3 py-1">
        {explanation ? (
          <div role="group" aria-label="View" className="flex gap-1">
            {(["code", "explain"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                aria-pressed={view === tab}
                onClick={() => setView(tab)}
                className={cn(
                  "cursor-pointer rounded-md px-2 py-0.5 text-xs capitalize",
                  view === tab ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        ) : (
          <div aria-hidden className="flex gap-1.5">
            {HEADER_DOTS.map((color) => (
              <span key={color} className={`size-3 rounded-full ${color}`} />
            ))}
          </div>
        )}
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate text-xs text-muted-foreground">
            {language.trim() || "plain text"}
          </span>
          {explain &&
            (explain.isPro ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Explain this code"
                title="Explain this code"
                disabled={explaining}
                onClick={handleExplain}
              >
                {explaining ? <Loader2 className="animate-spin" /> : <Sparkles />}
              </Button>
            ) : (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <span
                      role="img"
                      aria-label="AI features require Pro subscription"
                      className="grid size-7 place-items-center text-yellow-500"
                    />
                  }
                >
                  <Crown className="size-4" />
                </TooltipTrigger>
                <TooltipContent>AI features require Pro subscription</TooltipContent>
              </Tooltip>
            ))}
          <CopyButton value={view === "explain" && explanation ? explanation : value} label={view === "explain" ? "Copy explanation" : "Copy code"} />
        </div>
      </div>
      {explanation && view === "explain" && <Preview value={explanation} />}
      {/* Stays mounted while the explanation shows, so the editor keeps its state. */}
      <div className={explanation && view === "explain" ? "hidden" : undefined}>
        <Editor
          height={Math.max(height, minHeight)}
          language={toMonacoLanguage(language)}
          value={value}
          theme={THEME}
          beforeMount={defineTheme}
          onMount={handleMount}
          onChange={(next) => onChange?.(next ?? "")}
          loading={<span className="text-sm text-muted-foreground">Loading editor...</span>}
          options={{
            ariaLabel: label,
            readOnly,
            domReadOnly: readOnly,
            automaticLayout: true,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            fontSize: 13,
            padding: { top: 8, bottom: 8 },
            renderLineHighlight: readOnly ? "none" : "line",
            overviewRulerLanes: 0,
            scrollbar: {
              verticalScrollbarSize: 10,
              horizontalScrollbarSize: 10,
              useShadows: false,
              // Lets the dialog scroll once the editor reaches its end.
              alwaysConsumeMouseWheel: false,
            },
          }}
        />
      </div>
    </div>
  );
}
