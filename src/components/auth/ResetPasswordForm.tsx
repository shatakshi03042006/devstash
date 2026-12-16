"use client";

import { useActionState } from "react";

import { resetPassword } from "@/actions/password-reset";
import { FormField } from "@/components/auth/FormField";
import { InvalidResetLink } from "@/components/auth/InvalidResetLink";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/shared/Notice";

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPassword, {});

  if (state.linkExpired) return <InvalidResetLink />;

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />
      <FormField label="New password" name="password" type="password" autoComplete="new-password" />
      <FormField
        label="Confirm new password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
      />
      {state.error && (
        <Notice variant="error">
          {state.error}
        </Notice>
      )}
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Saving..." : "Set new password"}
      </Button>
    </form>
  );
}
