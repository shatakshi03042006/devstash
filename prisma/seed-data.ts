export const SYSTEM_TYPES = [
  { key: "snippet", icon: "Code", color: "#3b82f6" },
  { key: "prompt", icon: "Sparkles", color: "#8b5cf6" },
  { key: "command", icon: "Terminal", color: "#f97316" },
  { key: "note", icon: "StickyNote", color: "#fde047" },
  { key: "file", icon: "File", color: "#6b7280" },
  { key: "image", icon: "Image", color: "#ec4899" },
  { key: "link", icon: "Link", color: "#10b981" },
] as const;

type TypeKey = (typeof SYSTEM_TYPES)[number]["key"];

interface SeedItem {
  type: TypeKey;
  title: string;
  description: string;
  content?: string;
  url?: string;
  language?: string;
  isPinned?: boolean;
  tags?: string[];
}

interface SeedCollection {
  name: string;
  description: string;
  defaultType: TypeKey;
  items: SeedItem[];
}

const reactPatterns: SeedItem[] = [
  {
    type: "snippet",
    title: "useDebounce Hook",
    isPinned: true,
    tags: ["react", "hooks"],
    description: "Delay updating a value until it stops changing",
    language: "typescript",
    content: `import { useEffect, useState } from "react";

export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}`,
  },
  {
    type: "snippet",
    title: "Typed Context Provider",
    tags: ["react", "typescript"],
    description: "Context with a hook that fails loudly outside its provider",
    language: "typescript",
    content: `import { createContext, useContext, useState, type ReactNode } from "react";

type Theme = "dark" | "light";

const ThemeContext = createContext<{ theme: Theme; toggle: () => void } | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");
  const toggle = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  return <ThemeContext value={{ theme, toggle }}>{children}</ThemeContext>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}`,
  },
  {
    type: "snippet",
    title: "groupBy Utility",
    description: "Group an array into an object keyed by a callback result",
    language: "typescript",
    content: `export function groupBy<T, K extends PropertyKey>(list: T[], getKey: (item: T) => K) {
  return list.reduce(
    (groups, item) => {
      (groups[getKey(item)] ||= []).push(item);
      return groups;
    },
    {} as Record<K, T[]>,
  );
}`,
  },
];

const aiWorkflows: SeedItem[] = [
  {
    type: "prompt",
    title: "Code Review",
    isPinned: true,
    tags: ["ai", "review"],
    description: "Focused review ordered by severity",
    content:
      "Review the following code for bugs, security issues, performance problems and readability. List findings by severity, and for each one give the line, why it matters and a suggested fix.",
  },
  {
    type: "prompt",
    title: "Documentation Generator",
    description: "Write docs for a module or function",
    content:
      "Write documentation for the code below. Cover its purpose, parameters, return value, errors it can throw and one realistic usage example. Do not describe behavior the code does not have.",
  },
  {
    type: "prompt",
    title: "Refactoring Assistant",
    description: "Simplify code without changing behavior",
    content:
      "Refactor this code to be simpler and easier to read without changing its behavior. Explain each change briefly and point out anything that looks like an existing bug instead of silently fixing it.",
  },
];

const devOps: SeedItem[] = [
  {
    type: "snippet",
    title: "Next.js Dockerfile",
    tags: ["docker", "deployment"],
    description: "Multi-stage build for a Next.js app",
    language: "dockerfile",
    content: `FROM node:24-alpine AS build
WORKDIR /app
COPY . .
RUN npm ci
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app ./
EXPOSE 3000
CMD ["npm", "start"]`,
  },
  {
    type: "command",
    title: "Deploy with Migrations",
    description: "Apply committed migrations, then build and start",
    language: "bash",
    content: "npm ci && npx prisma migrate deploy && npm run build && npm start",
  },
  {
    type: "link",
    title: "Docker Documentation",
    description: "Official Docker guides and reference",
    url: "https://docs.docker.com/",
  },
  {
    type: "link",
    title: "GitHub Actions Documentation",
    description: "CI/CD workflows on GitHub",
    url: "https://docs.github.com/en/actions",
  },
];

const terminalCommands: SeedItem[] = [
  {
    type: "command",
    title: "Undo Last Commit",
    isPinned: true,
    tags: ["git"],
    description: "Remove the last commit but keep its changes staged",
    language: "bash",
    content: "git reset --soft HEAD~1",
  },
  {
    type: "command",
    title: "Follow Container Logs",
    description: "Stream the last 100 log lines of a container",
    language: "bash",
    content: "docker logs -f --tail 100 <container>",
  },
  {
    type: "command",
    title: "Find Process on a Port",
    description: "Show what is listening on port 3000 (macOS/Linux)",
    language: "bash",
    content: "lsof -i :3000",
  },
  {
    type: "command",
    title: "List Outdated Packages",
    description: "See which npm dependencies have newer versions",
    language: "bash",
    content: "npm outdated",
  },
];

const designResources: SeedItem[] = [
  {
    type: "link",
    title: "Tailwind CSS Docs",
    tags: ["css", "docs"],
    description: "Utility class reference",
    url: "https://tailwindcss.com/docs",
  },
  {
    type: "link",
    title: "shadcn/ui",
    description: "Copy-and-own React components",
    url: "https://ui.shadcn.com/",
  },
  {
    type: "link",
    title: "Material Design",
    description: "Google's design system",
    url: "https://m3.material.io/",
  },
  {
    type: "link",
    title: "Lucide Icons",
    description: "Open source icon library",
    url: "https://lucide.dev/icons/",
  },
];

export const COLLECTIONS: SeedCollection[] = [
  {
    name: "React Patterns",
    description: "Reusable React patterns and hooks",
    defaultType: "snippet",
    items: reactPatterns,
  },
  {
    name: "AI Workflows",
    description: "AI prompts and workflow automations",
    defaultType: "prompt",
    items: aiWorkflows,
  },
  {
    name: "DevOps",
    description: "Infrastructure and deployment resources",
    defaultType: "snippet",
    items: devOps,
  },
  {
    name: "Terminal Commands",
    description: "Useful shell commands for everyday development",
    defaultType: "command",
    items: terminalCommands,
  },
  {
    name: "Design Resources",
    description: "UI/UX resources and references",
    defaultType: "link",
    items: designResources,
  },
];
