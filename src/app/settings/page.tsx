import type { Metadata } from "next";
import { Suspense } from "react";

import { AccountActions } from "@/components/settings/AccountActions";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Settings - DevStash" };

export default function SettingsPage() {
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <Suspense fallback={<Skeleton className="h-64" />}>
        <AccountActions />
      </Suspense>
    </div>
  );
}
