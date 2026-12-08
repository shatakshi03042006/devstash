import { Pin } from "lucide-react";

import { ItemSection } from "@/components/dashboard/ItemSection";
import { getPinnedItems } from "@/lib/db/items";

export async function PinnedItems() {
  return <ItemSection title="Pinned" icon={Pin} list={await getPinnedItems()} />;
}
