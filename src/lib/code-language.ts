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
