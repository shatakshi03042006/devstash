import type { Metadata } from "next";
import { Settings } from "lucide-react";
import { Suspense } from "react";

import { AccountActions } from "@/components/settings/AccountActions";
import { PageHeader } from "@/components/shared/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Settings - DevStash" };

export default function SettingsPage() {
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <PageHeader title="Settings" description="Manage your password and account" icon={Settings} />
      <Suspense fallback={<Skeleton className="h-64" />}>
        <AccountActions />
      </Suspense>
    </div>
  );
}
