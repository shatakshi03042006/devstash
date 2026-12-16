"use client";

import { Check, Loader2, Sparkles, X } from "lucide-react";
import { useActionState, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";

import { generateAutoTags, generateDescription } from "@/actions/ai";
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
import { splitTags } from "@/lib/ai/tags";
import { CREATABLE_TYPE_KEYS, MAX_TAGS, type CreatableTypeKey } from "@/lib/item-schemas";

const TYPE_OPTIONS = CREATABLE_TYPE_KEYS.map((key) => ({
  value: key,
  label: key.charAt(0).toUpperCase() + key.slice(1),
}));

const HAS_LANGUAGE: CreatableTypeKey[] = ["snippet", "command"];

interface ItemFormProps {
  defaultType?: CreatableTypeKey;
  // When given, the form edits this item and its type can't change.
  item?: ItemDetail;
  // Shows the AI Suggest Tags button. Free users don't see it, and the server checks Pro anyway.
  canUseAi?: boolean;
  onSaved: () => void;
}

// Creates a new item, or edits `item` when one is given.
export function ItemForm({ defaultType = "snippet", item, canUseAi = false, onSaved }: ItemFormProps) {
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
  const [suggesting, startSuggesting] = useTransition();
  // Tags the AI proposed that the user hasn't accepted or rejected yet.
  const [suggestions, setSuggestions] = useState<string[]>([]);
  // Until one is picked, the type decides: shell for commands, plain text for snippets.
  const [pickedLanguage, setLanguage] = useState<string | null>(item?.language ?? null);
  const isCode = HAS_LANGUAGE.includes(type);
  const language = pickedLanguage ?? getDefaultLanguage(type);

  // The AI buttons need something to work from: a title, or the content (the URL for links).
  const hasSource = Boolean(title.trim() || (type === "link" ? url.trim() : content.trim()));
  const NEEDS_SOURCE = "Add a title or some content first.";

  function handleGenerate() {
    if (!hasSource) {
      toast.error(NEEDS_SOURCE);
      return;
    }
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

  function handleSuggestTags() {
    if (!hasSource) {
      toast.error(NEEDS_SOURCE);
      return;
    }
    startSuggesting(async () => {
      const result = await generateAutoTags({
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
      setSuggestions(result.tags ?? []);
    });
  }

  function acceptTag(tag: string) {
    const current = splitTags(tags);
    setSuggestions((list) => list.filter((value) => value !== tag));
    if (current.includes(tag)) return;
    if (current.length >= MAX_TAGS) {
      toast.error(`Use at most ${MAX_TAGS} tags.`);
      return;
    }
    setTags([...current, tag].join(", "));
  }

  function rejectTag(tag: string) {
    setSuggestions((list) => list.filter((value) => value !== tag));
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
            disabled={generating}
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
        <div className="flex items-center justify-between">
          <Label htmlFor="tags">Tags</Label>
          {canUseAi && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={suggesting}
              onClick={handleSuggestTags}
            >
              {suggesting ? <Loader2 className="animate-spin" /> : <Sparkles />}
              Suggest tags
            </Button>
          )}
        </div>
        <Input
          id="tags"
          name="tags"
          placeholder="react, hooks (comma separated)"
          autoComplete="off"
          value={tags}
          onChange={(event) => setTags(event.target.value)}
        />
        {suggestions.length > 0 && (
          <ul aria-label="Suggested tags" className="flex flex-wrap gap-2">
            {suggestions.map((tag) => (
              <li
                key={tag}
                className="flex items-center gap-0.5 rounded-full border border-blue-500/30 bg-blue-500/10 py-0.5 pr-1 pl-2.5 text-xs text-blue-300"
              >
                {tag}
                <button
                  type="button"
                  aria-label={`Accept tag ${tag}`}
                  onClick={() => acceptTag(tag)}
                  className="grid size-5 cursor-pointer place-items-center rounded-full hover:bg-emerald-500/20 hover:text-emerald-400"
                >
                  <Check className="size-3" />
                </button>
                <button
                  type="button"
                  aria-label={`Reject tag ${tag}`}
                  onClick={() => rejectTag(tag)}
                  className="grid size-5 cursor-pointer place-items-center rounded-full hover:bg-destructive/20 hover:text-destructive"
                >
                  <X className="size-3" />
                </button>
              </li>
            ))}
          </ul>
        )}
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
