import { Clock, Pin } from "lucide-react";
import { Suspense } from "react";

import { ItemSection } from "@/components/dashboard/ItemSection";
import { RecentCollections } from "@/components/dashboard/RecentCollections";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { Skeleton } from "@/components/ui/skeleton";
import { items } from "@/lib/mock-data";

const pinnedItems = items.filter((item) => item.isPinned);
const recentItems = [...items]
  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  .slice(0, 10);

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-muted-foreground">Your developer knowledge hub</p>
      </div>
      <Suspense fallback={<Skeleton className="h-24" />}>
        <StatsCards />
      </Suspense>
      <Suspense fallback={<Skeleton className="h-80" />}>
        <RecentCollections />
      </Suspense>
      <ItemSection title="Pinned" icon={Pin} list={pinnedItems} />
      <ItemSection title="Recent Items" icon={Clock} list={recentItems} />
    </div>
  );
}
