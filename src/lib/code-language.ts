// Short names people type, mapped to Monaco language ids.
const ALIASES: Record<string, string> = {
  bash: "shell",
  sh: "shell",
  zsh: "shell",
  js: "javascript",
  jsx: "javascript",
  ts: "typescript",
  tsx: "typescript",
  py: "python",
  rb: "ruby",
  rs: "rust",
  yml: "yaml",
  md: "markdown",
  "c++": "cpp",
  "c#": "csharp",
  docker: "dockerfile",
  ps1: "powershell",
};

// Monaco treats ids it doesn't know as plain text.
export function toMonacoLanguage(language: string) {
  const name = language.trim().toLowerCase();
  if (!name) return "plaintext";

  return Object.hasOwn(ALIASES, name) ? ALIASES[name] : name;
}

export interface LanguageOption {
  // Monaco language id, stored on the item.
  value: string;
  label: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { value: "plaintext", label: "Plain text" },
  { value: "typescript", label: "TypeScript" },
  { value: "javascript", label: "JavaScript" },
  { value: "python", label: "Python" },
  { value: "java", label: "Java" },
  { value: "csharp", label: "C#" },
  { value: "cpp", label: "C++" },
  { value: "c", label: "C" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
  { value: "php", label: "PHP" },
  { value: "ruby", label: "Ruby" },
  { value: "swift", label: "Swift" },
  { value: "kotlin", label: "Kotlin" },
  { value: "html", label: "HTML" },
  { value: "css", label: "CSS" },
  { value: "scss", label: "SCSS" },
  { value: "json", label: "JSON" },
  { value: "yaml", label: "YAML" },
  { value: "markdown", label: "Markdown" },
  { value: "sql", label: "SQL" },
  { value: "graphql", label: "GraphQL" },
  { value: "shell", label: "Bash / Shell" },
  { value: "powershell", label: "PowerShell" },
  { value: "dockerfile", label: "Dockerfile" },
  { value: "xml", label: "XML" },
];

export function getDefaultLanguage(typeKey: string) {
  return typeKey === "command" ? "shell" : "plaintext";
}

// The options plus the item's current language when it isn't listed (old free-text values),
// so editing an item never loses its language. Aliases such as "ts" resolve to their listed id.
export function getLanguageOptions(current = ""): LanguageOption[] {
  const value = current.trim();
  if (!value) return LANGUAGE_OPTIONS;

  const resolved = toMonacoLanguage(value);
  if (LANGUAGE_OPTIONS.some((option) => option.value === resolved)) return LANGUAGE_OPTIONS;
  return [...LANGUAGE_OPTIONS, { value, label: value }];
}
