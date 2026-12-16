"use client";

import Link from "next/link";
import { useActionState } from "react";

import { signInWithCredentials } from "@/actions/auth";
import { FormField } from "@/components/auth/FormField";
import { ResendVerificationForm } from "@/components/auth/ResendVerificationForm";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/shared/Notice";

interface SignInFormProps {
  callbackUrl?: string;
}

export function SignInForm({ callbackUrl }: SignInFormProps) {
  const [state, action, pending] = useActionState(signInWithCredentials, {});

  return (
    <>
      <form action={action} className="flex flex-col gap-4">
        <input type="hidden" name="callbackUrl" value={callbackUrl ?? ""} />
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.email}
        />
        <FormField label="Password" name="password" type="password" autoComplete="current-password" />
        <Link
          href="/forgot-password"
          className="-mt-2 self-end text-sm text-muted-foreground underline underline-offset-4"
        >
          Forgot password?
        </Link>
        {state.error && (
          <Notice variant="error">
            {state.error}
          </Notice>
        )}
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Signing in..." : "Sign in"}
        </Button>
      </form>
      {state.unverified && <ResendVerificationForm email={state.email} />}
    </>
  );
}
