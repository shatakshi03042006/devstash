"use client";

import { useActionState } from "react";

import { requestPasswordReset } from "@/actions/password-reset";
import { FormField } from "@/components/auth/FormField";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/shared/Notice";

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, {});

  return (
    <form action={action} className="flex flex-col gap-4">
      <FormField label="Email" name="email" type="email" autoComplete="email" />
      {state.error && (
        <Notice variant="error">
          {state.error}
        </Notice>
      )}
      {state.message && (
        <Notice variant="success">
          {state.message}
        </Notice>
      )}
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Sending..." : "Send reset link"}
      </Button>
    </form>
  );
}
