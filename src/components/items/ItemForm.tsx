"use client";

import { Loader2, Sparkles } from "lucide-react";
import { useActionState, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";

import { generateDescription } from "@/actions/ai";
import { createItem, updateItem } from "@/actions/items";
import { CodeEditor } from "@/components/items/CodeEditor";
import { LanguageSelect } from "@/components/items/LanguageSelect";
import { MarkdownEditor } from "@/components/items/MarkdownEditor";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Notice } from "@/components/shared/Notice";
import { getDefaultLanguage } from "@/lib/code-language";
import type { ItemDetail } from "@/lib/db/items";
import { CREATABLE_TYPE_KEYS, type CreatableTypeKey } from "@/lib/item-schemas";

const TYPE_OPTIONS = CREATABLE_TYPE_KEYS.map((key) => ({
  value: key,
  label: key.charAt(0).toUpperCase() + key.slice(1),
}));

const HAS_LANGUAGE: CreatableTypeKey[] = ["snippet", "command"];

interface ItemFormProps {
  defaultType?: CreatableTypeKey;
  // When given, the form edits this item and its type can't change.
  item?: ItemDetail;
  onSaved: () => void;
}

// Creates a new item, or edits `item` when one is given.
export function ItemForm({ defaultType = "snippet", item, onSaved }: ItemFormProps) {
  const editing = Boolean(item);
  const [type, setType] = useState<CreatableTypeKey>((item?.typeKey as CreatableTypeKey) ?? defaultType);
  const [state, action, pending] = useActionState(item ? updateItem.bind(null, item.id) : createItem, {});
  // Held here so it survives switching types and feeds the code editor.
  const [content, setContent] = useState(item?.content ?? "");
  // Controlled so the AI button can read what is typed, saved or not.
  const [title, setTitle] = useState(item?.title ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [url, setUrl] = useState(item?.url ?? "");
  const [tags, setTags] = useState(item?.tags.join(", ") ?? "");
  const [generating, startGenerating] = useTransition();
  // Until one is picked, the type decides: shell for commands, plain text for snippets.
  const [pickedLanguage, setLanguage] = useState<string | null>(item?.language ?? null);
  const isCode = HAS_LANGUAGE.includes(type);
  const language = pickedLanguage ?? getDefaultLanguage(type);

  function handleGenerate() {
    startGenerating(async () => {
      const result = await generateDescription({
        type,
        title,
        content: type === "link" ? "" : content,
        language: isCode ? language : "",
        url: type === "link" ? url : "",
        tags,
      });
      if (result.error) {
        toast.error(result.error);
        return;
      }
      setDescription(result.description ?? "");
    });
  }

  useEffect(() => {
    if (!state.success) return;
    toast.success(editing ? "Item saved" : "Item created");
    onSaved();
  }, [state, onSaved, editing]);

  return (
    <form action={action} className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="type">Type</Label>
        <Select
          name="type"
          value={type}
          disabled={editing}
          items={TYPE_OPTIONS}
          onValueChange={(value) => value && setType(value as CreatableTypeKey)}
        >
          <SelectTrigger id="type" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TYPE_OPTIONS.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          name="title"
          required
          maxLength={200}
          autoComplete="off"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="description">Description</Label>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Generate description with AI"
            title="Generate description with AI"
            disabled={generating || !(title.trim() || (type === "link" ? url.trim() : content.trim()))}
            onClick={handleGenerate}
          >
            {generating ? <Loader2 className="animate-spin" /> : <Sparkles />}
          </Button>
        </div>
        <Textarea
          id="description"
          name="description"
          rows={2}
          maxLength={2000}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </div>

      {type === "link" ? (
        <div className="flex flex-col gap-2">
          <Label htmlFor="url">URL</Label>
          <Input
            id="url"
            name="url"
            type="url"
            required
            placeholder="https://"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
          />
        </div>
      ) : (
        <>
          {isCode && <LanguageSelect value={language} onChange={setLanguage} />}
          <div className="flex min-w-0 flex-col gap-2">
            <span className="text-sm font-medium">Content</span>
            {isCode ? (
              <CodeEditor value={content} language={language} onChange={setContent} label="Content" />
            ) : (
              <MarkdownEditor value={content} onChange={setContent} label="Content" />
            )}
            {/* The editors aren't form fields, so the text is posted from here. */}
            <input type="hidden" name="content" value={content} />
          </div>
        </>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="tags">Tags</Label>
        <Input
          id="tags"
          name="tags"
          placeholder="react, hooks (comma separated)"
          autoComplete="off"
          value={tags}
          onChange={(event) => setTags(event.target.value)}
        />
      </div>

      {state.error && (
        <Notice variant="error">
          {state.error}
        </Notice>
      )}

      <DialogFooter>
        {/* The hidden content input can't be `required`, so block empty content here. */}
        <Button type="submit" disabled={pending || (type !== "link" && !content.trim())}>
          {editing ? (pending ? "Saving..." : "Save changes") : pending ? "Creating..." : "Create item"}
        </Button>
      </DialogFooter>
    </form>
  );
}
