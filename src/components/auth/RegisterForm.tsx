"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { FormField } from "@/components/auth/FormField";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/shared/Notice";
import { registerSchema } from "@/lib/auth-schemas";

const GENERIC_ERROR = "Something went wrong. Please try again.";

interface RegisterData {
  verificationRequired: boolean;
  emailSent: boolean;
}

interface RegisterResult {
  error?: string;
  data?: RegisterData;
}

// Tells the sign-in page which message to show.
function registeredStatus(data?: RegisterData) {
  if (data && !data.verificationRequired) return "ready";
  return data?.emailSent ? "sent" : "unsent";
}

async function register(data: unknown): Promise<RegisterResult> {
  try {
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result: RegisterResult = await response.json();
    if (response.ok) return { data: result.data };

    return { error: result.error ?? GENERIC_ERROR };
  } catch {
    return { error: GENERIC_ERROR };
  }
}

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));

    const parsed = registerSchema.safeParse(data);
    if (!parsed.success) return setError(parsed.error.issues[0].message);

    setError(null);
    setPending(true);
    const result = await register(data);
    setPending(false);

    if (result.error) return setError(result.error);
    router.push(`/sign-in?registered=${registeredStatus(result.data)}`);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <FormField label="Name" name="name" autoComplete="name" />
      <FormField label="Email" name="email" type="email" autoComplete="email" />
      <FormField label="Password" name="password" type="password" autoComplete="new-password" />
      <FormField
        label="Confirm password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
      />
      {error && (
        <Notice variant="error">
          {error}
        </Notice>
      )}
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Creating account..." : "Create account"}
      </Button>
    </form>
  );
}
