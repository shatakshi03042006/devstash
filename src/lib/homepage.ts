import { FolderOpen, Search } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const SIGN_IN_HREF = "/sign-in";
export const REGISTER_HREF = "/register";

export const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
];

export interface Feature {
  title: string;
  description: string;
  // Item type whose icon and color the card uses.
  typeKey: string;
  // Replaces the type icon for features that are not an item type.
  icon?: LucideIcon;
}

export const FEATURES: Feature[] = [
  {
    title: "Code Snippets",
    description: "Save reusable code with syntax highlighting, language labels and one-click copy.",
    typeKey: "snippet",
  },
  {
    title: "AI Prompts",
    description: "Keep the prompts that work. Store, tweak and reuse them across every model.",
    typeKey: "prompt",
  },
  {
    title: "Instant Search",
    description: "Press Ctrl+K and find any snippet, note or command by title, tag or content.",
    typeKey: "file",
    icon: Search,
  },
  {
    title: "Commands",
    description: "Never re-google that git, docker or kubectl incantation again.",
    typeKey: "command",
  },
  {
    title: "Files & Docs",
    description: "Attach PDFs, configs and images next to the knowledge they belong to.",
    typeKey: "image",
  },
  {
    title: "Collections",
    description: 'Group anything together: a project, a stack, or "things for the next interview".',
    typeKey: "link",
    icon: FolderOpen,
  },
];

export const AI_FEATURES = [
  "Auto-suggested tags for every item",
  "One-line summaries of long snippets and notes",
  '"Explain this code" in plain English',
  "Prompt optimizer for sharper AI prompts",
];

export const AI_TAGS = ["react", "hooks", "typescript", "debounce"];

export type Billing = "monthly" | "yearly";

export const BILLING_OPTIONS: { value: Billing; label: string; badge?: string }[] = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly", badge: "save 25%" },
];

export const PRO_MONTHLY_PRICE = 8;
export const PRO_YEARLY_PRICE = 72;

export interface ProPrice {
  amount: string;
  per: string;
  note: string;
}

export function getProPrice(billing: Billing): ProPrice {
  if (billing === "yearly") {
    return {
      amount: `$${PRO_YEARLY_PRICE}`,
      per: "/year",
      note: `Billed yearly, that's $${PRO_YEARLY_PRICE / 12}/month`,
    };
  }
  return { amount: `$${PRO_MONTHLY_PRICE}`, per: "/month", note: "Billed monthly" };
}

export interface Plan {
  name: string;
  features: string[];
  cta: string;
  href: string;
  highlighted?: boolean;
}

export const PLANS: Plan[] = [
  {
    name: "Free",
    features: ["50 items", "3 collections", "Search and tags", "Snippets, commands, notes and links"],
    cta: "Get Started",
    href: REGISTER_HREF,
  },
  {
    name: "Pro",
    features: [
      "Unlimited items and collections",
      "File and image uploads",
      "AI tags, summaries and explanations",
      "Prompt optimizer",
    ],
    cta: "Go Pro",
    // Billing doesn't exist yet, so Pro starts at registration too.
    href: REGISTER_HREF,
    highlighted: true,
  },
];

export const FOOTER_COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "Pricing", href: "#pricing" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign In", href: SIGN_IN_HREF },
      { label: "Register", href: REGISTER_HREF },
    ],
  },
];

export const PREVIEW_NAV = [
  { typeKey: "snippet", label: "Snippets" },
  { typeKey: "prompt", label: "Prompts" },
  { typeKey: "command", label: "Commands" },
  { typeKey: "note", label: "Notes" },
  { typeKey: "file", label: "Files" },
  { typeKey: "image", label: "Images" },
  { typeKey: "link", label: "Links" },
];

export const PREVIEW_SECTIONS = [
  {
    heading: "Pinned",
    cards: [
      { typeKey: "snippet", title: "useDebounce hook", meta: "React · TypeScript" },
      { typeKey: "prompt", title: "Code review prompt", meta: "AI · Review" },
    ],
  },
  {
    heading: "Recent",
    cards: [
      { typeKey: "command", title: "Docker cleanup", meta: "Shell · Docker" },
      { typeKey: "note", title: "API design notes", meta: "Notes · REST" },
      { typeKey: "file", title: "Deploy checklist", meta: "PDF · Ops" },
      { typeKey: "link", title: "Next.js docs", meta: "Link · Docs" },
    ],
  },
];

export const CHAOS_ICONS = [
  { name: "notion", title: "Notion" },
  { name: "github", title: "GitHub" },
  { name: "slack", title: "Slack" },
  { name: "vscode", title: "VS Code" },
  { name: "browser", title: "Browser tabs" },
  { name: "terminal", title: "Terminal" },
  { name: "text", title: "Text file" },
  { name: "bookmark", title: "Bookmark" },
] as const;

export type ChaosIconName = (typeof CHAOS_ICONS)[number]["name"];

// Keeps a value inside [min, max]; used to bounce chaos icons off the walls.
export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

// Speed after capping the vector's length, direction unchanged.
export function capSpeed(vx: number, vy: number, max: number): [number, number] {
  const speed = Math.hypot(vx, vy);
  if (speed <= max) return [vx, vy];
  return [(vx / speed) * max, (vy / speed) * max];
}
