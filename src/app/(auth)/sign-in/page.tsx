import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { signInWithGitHub } from "@/actions/auth";
import { AuthCard } from "@/components/auth/AuthCard";
import { SignInForm } from "@/components/auth/SignInForm";
import { VerificationNotice } from "@/components/auth/VerificationNotice";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Notice } from "@/components/shared/Notice";

export const metadata: Metadata = { title: "Sign in - DevStash" };

type SearchParams = PageProps<"/sign-in">["searchParams"];

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

// Auth.js sends GitHub sign-in failures back here as ?error=
function errorMessage(code: string | undefined) {
  if (!code) return null;
  if (code === "OAuthAccountNotLinked") {
    return "This email is already registered. Sign in with your password.";
  }
  return "Sign-in failed. Please try again.";
}

async function SignInOptions({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const callbackUrl = first(params.callbackUrl);
  const error = errorMessage(first(params.error));

  return (
    <>
      {params.reset === "success" && (
        <Notice variant="success">
          Password changed. Sign in with your new password.
        </Notice>
      )}
      <VerificationNotice
        registered={first(params.registered)}
        verification={first(params.verification)}
      />
      {error && (
        <Notice variant="error">
          {error}
        </Notice>
      )}
      <SignInForm callbackUrl={callbackUrl} />
      <Separator />
      <form action={signInWithGitHub} className="flex flex-col">
        <input type="hidden" name="callbackUrl" value={callbackUrl ?? ""} />
        <Button type="submit" variant="outline" size="lg">
          Sign in with GitHub
        </Button>
      </form>
    </>
  );
}

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <AuthCard title="Sign in" description="Welcome back to DevStash">
      <Suspense fallback={<Skeleton className="h-60" />}>
        <SignInOptions searchParams={searchParams} />
      </Suspense>
      <p className="text-center text-muted-foreground">
        No account?{" "}
        <Link href="/register" className="text-foreground underline underline-offset-4">
          Register
        </Link>
      </p>
    </AuthCard>
  );
}
