"use client";

import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { CopyButton } from "@/components/items/CopyButton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const PANEL = "max-h-[400px] min-h-40 overflow-y-auto";

interface MarkdownEditorProps {
  value: string;
  // Leave out to show the rendered Markdown read-only.
  onChange?: (value: string) => void;
  label?: string;
}

export function Preview({ value }: { value: string }) {
  return (
    <div className={`markdown-preview ${PANEL} p-3`}>
      {value.trim() ? (
        // Raw HTML in the text is left out; only Markdown is rendered.
        <Markdown
          remarkPlugins={[remarkGfm]}
          components={{
            a: ({ href, children }) => (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            ),
          }}
        >
          {value}
        </Markdown>
      ) : (
        <p className="text-muted-foreground">Nothing to preview.</p>
      )}
    </div>
  );
}

export function MarkdownEditor({ value, onChange, label = "Markdown" }: MarkdownEditorProps) {
  const copy = <CopyButton value={value} label="Copy text" />;

  if (!onChange) {
    return (
      <div className="min-w-0 overflow-hidden rounded-lg border bg-card">
        <div className="flex items-center justify-between border-b px-3 py-1">
          <span className="text-sm text-muted-foreground">Preview</span>
          {copy}
        </div>
        <Preview value={value} />
      </div>
    );
  }

  return (
    <Tabs defaultValue="write" className="min-w-0 gap-0 overflow-hidden rounded-lg border bg-card">
      <div className="flex items-center justify-between border-b px-2 py-1">
        <TabsList variant="line">
          <TabsTrigger value="write">Write</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>
        {copy}
      </div>
      <TabsContent value="write">
        <textarea
          aria-label={label}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`markdown-scroll block field-sizing-content w-full resize-none bg-transparent p-3 text-sm outline-none ${PANEL}`}
        />
      </TabsContent>
      <TabsContent value="preview">
        <Preview value={value} />
      </TabsContent>
    </Tabs>
  );
}
