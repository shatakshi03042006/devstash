"use client";

import Editor, { type BeforeMount, type OnMount } from "@monaco-editor/react";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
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

interface CodeEditorProps {
  value: string;
  language?: string;
  // Leave out to show the code read-only.
  onChange?: (value: string) => void;
  label?: string;
}

export function CodeEditor({ value, language = "", onChange, label = "Code" }: CodeEditorProps) {
  const readOnly = !onChange;
  const minHeight = readOnly ? 60 : 160;
  const [height, setHeight] = useState(minHeight);
  const [copied, setCopied] = useState(false);

  // Grows with the content up to the maximum, then scrolls.
  const handleMount: OnMount = (editor) => {
    const fit = () => setHeight(Math.min(editor.getContentHeight(), MAX_HEIGHT));
    editor.onDidContentSizeChange(fit);
    fit();
  };

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy to the clipboard.");
    }
  }

  return (
    <div className="min-w-0 overflow-hidden rounded-lg border bg-card">
      <div className="flex items-center justify-between gap-3 border-b px-3 py-1">
        <div aria-hidden className="flex gap-1.5">
          {HEADER_DOTS.map((color) => (
            <span key={color} className={`size-3 rounded-full ${color}`} />
          ))}
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate text-xs text-muted-foreground">
            {language.trim() || "plain text"}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={copied ? "Copied" : "Copy code"}
            onClick={handleCopy}
            disabled={!value}
          >
            {copied ? <Check /> : <Copy />}
          </Button>
        </div>
      </div>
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
  );
}
