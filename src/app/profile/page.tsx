import type { Metadata } from "next";
import { User } from "lucide-react";
import { Suspense } from "react";

import { ProfileInfo } from "@/components/profile/ProfileInfo";
import { ProfileStats } from "@/components/profile/ProfileStats";
import { PageHeader } from "@/components/shared/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Profile - DevStash" };

export default function ProfilePage() {
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <PageHeader title="Profile" description="Your account and usage" icon={User} />
      <Suspense fallback={<Skeleton className="h-28" />}>
        <ProfileInfo />
      </Suspense>
      <Suspense fallback={<Skeleton className="h-48" />}>
        <ProfileStats />
      </Suspense>
    </div>
  );
}
