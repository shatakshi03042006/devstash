import { LayoutDashboard } from "lucide-react";
import { Suspense } from "react";

import { PinnedItems } from "@/components/dashboard/PinnedItems";
import { RecentCollections } from "@/components/dashboard/RecentCollections";
import { RecentItems } from "@/components/dashboard/RecentItems";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { PageHeader } from "@/components/shared/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Dashboard" description="Your developer knowledge hub" icon={LayoutDashboard} />
      <Suspense fallback={<Skeleton className="h-24" />}>
        <StatsCards />
      </Suspense>
      <Suspense fallback={<Skeleton className="h-80" />}>
        <RecentCollections />
      </Suspense>
      <Suspense fallback={null}>
        <PinnedItems />
      </Suspense>
      <Suspense fallback={<Skeleton className="h-80" />}>
        <RecentItems />
      </Suspense>
    </div>
  );
}
