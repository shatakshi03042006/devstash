import type { ChaosIconName } from "@/lib/homepage";

const ICONS: Record<ChaosIconName, React.ReactNode> = {
  notion: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M8 17V7l8 10V7" />
    </>
  ),
  github: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 20v-3a3 3 0 0 1 1-2.3C7.5 14.4 6 13.2 6 11a3.5 3.5 0 0 1 1-2.5 3.5 3.5 0 0 1 .1-2.5s1 0 2.5 1.2a8 8 0 0 1 4.8 0C16 6 17 6 17 6a3.5 3.5 0 0 1 .1 2.5A3.5 3.5 0 0 1 18 11c0 2.2-1.5 3.4-4 3.7a3 3 0 0 1 1 2.3v3" />
    </>
  ),
  slack: <path d="M9 3v8M15 13v8M3 15h8M13 9h8" strokeWidth="3" strokeLinecap="round" />,
  vscode: (
    <>
      <path d="M17 3 7 12l10 9V3Z" strokeLinejoin="round" />
      <path d="M7 12 3 9v6l4-3Z" fill="currentColor" />
    </>
  ),
  browser: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 9h18M9 5v4" />
    </>
  ),
  terminal: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="m7 9 3 3-3 3M12 15h5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  text: (
    <>
      <path d="M6 3h8l4 4v14H6V3Z" strokeLinejoin="round" />
      <path d="M9 12h6M9 16h6" strokeLinecap="round" />
    </>
  ),
  bookmark: <path d="M7 3h10v18l-5-4-5 4V3Z" strokeLinejoin="round" />,
};

// Simple stand-ins for the tools your knowledge is scattered across, not brand logos.
export function ChaosIcon({ name }: { name: ChaosIconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="size-9"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}
