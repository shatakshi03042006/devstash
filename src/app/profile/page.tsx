import type { Metadata } from "next";
import { Suspense } from "react";

import { ProfileActions } from "@/components/profile/ProfileActions";
import { ProfileInfo } from "@/components/profile/ProfileInfo";
import { ProfileStats } from "@/components/profile/ProfileStats";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Profile - DevStash" };

export default function ProfilePage() {
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <h1 className="text-2xl font-semibold">Profile</h1>
      <Suspense fallback={<Skeleton className="h-28" />}>
        <ProfileInfo />
      </Suspense>
      <Suspense fallback={<Skeleton className="h-48" />}>
        <ProfileStats />
      </Suspense>
      <Suspense fallback={<Skeleton className="h-64" />}>
        <ProfileActions />
      </Suspense>
    </div>
  );
}
