import { SearchPalette } from "@/components/dashboard/SearchPalette";
import { getSearchData } from "@/lib/db/search";

// Loads the searchable data once, so the palette filters in the browser with no round-trips.
export async function GlobalSearch() {
  const { items, collections } = await getSearchData();

  return <SearchPalette items={items} collections={collections} />;
}
