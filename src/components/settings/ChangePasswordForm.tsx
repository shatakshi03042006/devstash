"use client";

import { useActionState } from "react";

import { changePassword } from "@/actions/profile";
import { FormField } from "@/components/auth/FormField";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/shared/Notice";

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePassword, {});

  return (
    <form action={action} className="flex max-w-sm flex-col gap-4">
      <FormField
        label="Current password"
        name="currentPassword"
        type="password"
        autoComplete="current-password"
      />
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
      {state.success && (
        <Notice variant="success">
          Password changed.
        </Notice>
      )}
      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Saving..." : "Change password"}
      </Button>
    </form>
  );
}
