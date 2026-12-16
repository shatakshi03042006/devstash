import { Layers } from "lucide-react";
import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="app-backdrop flex flex-1 flex-col items-center justify-center gap-6 p-6">
      <Link href="/" className="flex items-center gap-2.5 text-xl font-bold tracking-tight">
        <span className="grid size-9 place-items-center rounded-xl bg-linear-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/30">
          <Layers className="size-5" />
        </span>
        DevStash
      </Link>
      {children}
    </main>
  );
}
