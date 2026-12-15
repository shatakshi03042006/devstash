import { Code, File, Image, Link, Sparkles, StickyNote, Terminal } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface TypeStyle {
  icon: LucideIcon;
  text: string;
  border: string;
  dot: string;
}

const TYPE_STYLES: Record<string, TypeStyle> = {
  snippet: { icon: Code, text: "text-blue-500", border: "border-l-blue-500", dot: "bg-blue-500" },
  prompt: { icon: Sparkles, text: "text-violet-500", border: "border-l-violet-500", dot: "bg-violet-500" },
  command: { icon: Terminal, text: "text-orange-500", border: "border-l-orange-500", dot: "bg-orange-500" },
  note: { icon: StickyNote, text: "text-yellow-500", border: "border-l-yellow-500", dot: "bg-yellow-500" },
  file: { icon: File, text: "text-gray-500", border: "border-l-gray-500", dot: "bg-gray-500" },
  image: { icon: Image, text: "text-pink-500", border: "border-l-pink-500", dot: "bg-pink-500" },
  link: { icon: Link, text: "text-emerald-500", border: "border-l-emerald-500", dot: "bg-emerald-500" },
};

export function getTypeStyleByKey(key: string): TypeStyle {
  return TYPE_STYLES[key] ?? TYPE_STYLES.file;
}

// Orders types as they are listed above; unknown keys go last.
export function compareTypeKeys(a: string, b: string) {
  const keys = Object.keys(TYPE_STYLES);
  const rank = (key: string) => (keys.includes(key) ? keys.indexOf(key) : keys.length);
  return rank(a) - rank(b);
}

// Routes use the plural of the key: /items/snippets.
export function getTypeKeyFromSlug(slug: string) {
  return Object.keys(TYPE_STYLES).find((key) => `${key}s` === slug);
}
