import { cacheLife } from "next/cache";

// Cached so the year is computed on the server, not at prerender time or in the browser.
export async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
