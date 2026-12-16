import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2 text-lg font-bold">
      <span className="grid size-7 place-items-center rounded-lg bg-linear-to-br from-blue-500 to-blue-600 text-xs font-bold text-white">
        &lt;/&gt;
      </span>
      DevStash
    </Link>
  );
}
