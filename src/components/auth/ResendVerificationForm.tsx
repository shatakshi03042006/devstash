"use client";

import { useActionState } from "react";

import { resendVerification } from "@/actions/verification";
import { FormField } from "@/components/auth/FormField";
import { Button } from "@/components/ui/button";

interface ResendVerificationFormProps {
  // When the address is already known, only the button is shown.
  email?: string;
}

export function ResendVerificationForm({ email }: ResendVerificationFormProps) {
  const [state, action, pending] = useActionState(resendVerification, {});

  return (
    <form action={action} className="flex flex-col gap-3">
      {email ? (
        <input type="hidden" name="email" value={email} />
      ) : (
        <FormField label="Send a new link to" name="email" type="email" autoComplete="email" />
      )}
      <Button type="submit" variant="secondary" size="lg" disabled={pending}>
        {pending ? "Sending..." : "Resend verification email"}
      </Button>
      {state.message && (
        <p role="status" className="text-sm text-muted-foreground">
          {state.message}
        </p>
      )}
    </form>
  );
}
