import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AuthCard } from "@/components/auth/AuthCard";
import { InvalidResetLink } from "@/components/auth/InvalidResetLink";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { Skeleton } from "@/components/ui/skeleton";
import { isResetTokenValid } from "@/lib/password-reset";

export const metadata: Metadata = { title: "Reset password - DevStash" };

type SearchParams = PageProps<"/reset-password">["searchParams"];

async function ResetPasswordContent({ searchParams }: { searchParams: SearchParams }) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !(await isResetTokenValid(token))) return <InvalidResetLink />;

  return <ResetPasswordForm token={token} />;
}

export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return (
    <AuthCard title="Reset password" description="Choose a new password">
      <Suspense fallback={<Skeleton className="h-44" />}>
        <ResetPasswordContent searchParams={searchParams} />
      </Suspense>
      <Link href="/sign-in" className="text-center text-muted-foreground underline underline-offset-4">
        Back to sign in
      </Link>
    </AuthCard>
  );
}
