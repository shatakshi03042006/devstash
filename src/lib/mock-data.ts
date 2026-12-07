
export const currentUser = {
  id: "user_1",
  name: "John Doe",
  email: "john@example.com",
  image: null,
  isPro: true,
};


export const itemTypes = [
  { id: "type_snippet", key: "snippet", name: "Snippets", icon: "Code", color: "#3b82f6", itemCount: 24 },
  { id: "type_prompt", key: "prompt", name: "Prompts", icon: "Sparkles", color: "#8b5cf6", itemCount: 18 },
  { id: "type_command", key: "command", name: "Commands", icon: "Terminal", color: "#f97316", itemCount: 15 },
  { id: "type_note", key: "note", name: "Notes", icon: "StickyNote", color: "#eab308", itemCount: 12 },
  { id: "type_file", key: "file", name: "Files", icon: "File", color: "#6b7280", itemCount: 5 },
  { id: "type_image", key: "image", name: "Images", icon: "Image", color: "#ec4899", itemCount: 3 },
  { id: "type_link", key: "link", name: "Links", icon: "Link", color: "#10b981", itemCount: 8 },
];


export const collections = [
  {
    id: "col_react",
    name: "React Patterns",
    description: "Common React patterns and hooks",
    isFavorite: true,
    itemCount: 12,
    defaultTypeId: "type_snippet",
    typeIds: ["type_snippet", "type_note", "type_link"],
  },
  {
    id: "col_python",
    name: "Python Snippets",
    description: "Useful Python code snippets",
    isFavorite: false,
    itemCount: 8,
    defaultTypeId: "type_snippet",
    typeIds: ["type_snippet", "type_note"],
  },
  {
    id: "col_context",
    name: "Context Files",
    description: "AI context files for projects",
    isFavorite: true,
    itemCount: 5,
    defaultTypeId: "type_file",
    typeIds: ["type_file", "type_note"],
  },
  {
    id: "col_interview",
    name: "Interview Prep",
    description: "Technical interview preparation",
    isFavorite: false,
    itemCount: 24,
    defaultTypeId: "type_note",
    typeIds: ["type_note", "type_snippet", "type_link", "type_prompt"],
  },
  {
    id: "col_git",
    name: "Git Commands",
    description: "Frequently used git commands",
    isFavorite: true,
    itemCount: 15,
    defaultTypeId: "type_command",
    typeIds: ["type_command", "type_note"],
  },
  {
    id: "col_ai",
    name: "AI Prompts",
    description: "Curated AI prompts for coding",
    isFavorite: false,
    itemCount: 18,
    defaultTypeId: "type_prompt",
    typeIds: ["type_prompt", "type_snippet", "type_note"],
  },
];

export const items = [
  {
    id: "item_1",
    title: "useAuth Hook",
    description: "Custom authentication hook for React applications",
    typeId: "type_snippet",
    collectionIds: ["col_react"],
    tags: ["react", "auth", "hooks"],
    content: `export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}`,
    language: "typescript",
    url: null,
    isFavorite: true,
    isPinned: true,
    createdAt: "2026-01-15T10:00:00Z",
  },
  {
    id: "item_2",
    title: "API Error Handling Pattern",
    description: "Fetch wrapper with exponential backoff retry logic",
    typeId: "type_snippet",
    collectionIds: ["col_react"],
    tags: ["api", "error-handling", "fetch"],
    content: `async function fetchWithRetry(url: string, retries = 3): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(url);
    if (response.ok || attempt === retries) return response;
    await new Promise((resolve) => setTimeout(resolve, 2 ** attempt * 500));
  }
}`,
    language: "typescript",
    url: null,
    isFavorite: false,
    isPinned: true,
    createdAt: "2026-01-12T10:00:00Z",
  },
  {
    id: "item_3",
    title: "Code Review Prompt",
    description: "Prompt for a focused code review",
    typeId: "type_prompt",
    collectionIds: ["col_ai"],
    tags: ["ai", "review"],
    content: "Review this code for bugs, security issues and readability. List findings by severity.",
    language: null,
    url: null,
    isFavorite: true,
    isPinned: false,
    createdAt: "2026-01-10T10:00:00Z",
  },
  {
    id: "item_4",
    title: "Undo Last Commit",
    description: "Remove the last commit but keep its changes staged",
    typeId: "type_command",
    collectionIds: ["col_git"],
    tags: ["git"],
    content: "git reset --soft HEAD~1",
    language: "bash",
    url: null,
    isFavorite: false,
    isPinned: false,
    createdAt: "2026-01-08T10:00:00Z",
  },
  {
    id: "item_5",
    title: "Big O Cheat Sheet",
    description: "Common time complexities to remember",
    typeId: "type_note",
    collectionIds: ["col_interview"],
    tags: ["algorithms", "interview"],
    content: "- Hash map lookup: O(1)\n- Binary search: O(log n)\n- Merge sort: O(n log n)",
    language: "markdown",
    url: null,
    isFavorite: false,
    isPinned: false,
    createdAt: "2026-01-05T10:00:00Z",
  },
  {
    id: "item_6",
    title: "React Documentation",
    description: "Official React reference and guides",
    typeId: "type_link",
    collectionIds: ["col_react", "col_interview"],
    tags: ["react", "docs"],
    content: null,
    language: null,
    url: "https://react.dev",
    isFavorite: false,
    isPinned: false,
    createdAt: "2026-01-03T10:00:00Z",
  },
];
