import { Clock } from "lucide-react";

import { ItemSection } from "@/components/dashboard/ItemSection";
import { getRecentItems } from "@/lib/db/items";

export async function RecentItems() {
  return <ItemSection title="Recent Items" icon={Clock} list={await getRecentItems()} />;
}
