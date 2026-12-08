import { Code, File, Image, Link, Sparkles, StickyNote, Terminal } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { itemTypes } from "@/lib/mock-data";

interface TypeStyle {
  icon: LucideIcon;
  text: string;
  border: string;
}

const TYPE_STYLES: Record<string, TypeStyle> = {
  snippet: { icon: Code, text: "text-blue-500", border: "border-l-blue-500" },
  prompt: { icon: Sparkles, text: "text-violet-500", border: "border-l-violet-500" },
  command: { icon: Terminal, text: "text-orange-500", border: "border-l-orange-500" },
  note: { icon: StickyNote, text: "text-yellow-500", border: "border-l-yellow-500" },
  file: { icon: File, text: "text-gray-500", border: "border-l-gray-500" },
  image: { icon: Image, text: "text-pink-500", border: "border-l-pink-500" },
  link: { icon: Link, text: "text-emerald-500", border: "border-l-emerald-500" },
};

export function getTypeStyleByKey(key: string): TypeStyle {
  return TYPE_STYLES[key] ?? TYPE_STYLES.file;
}

export function getTypeStyle(typeId: string): TypeStyle {
  return getTypeStyleByKey(itemTypes.find((type) => type.id === typeId)?.key ?? "file");
}
