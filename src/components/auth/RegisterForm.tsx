"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { FormField } from "@/components/auth/FormField";
import { Button } from "@/components/ui/button";
import { registerSchema } from "@/lib/auth-schemas";

const GENERIC_ERROR = "Something went wrong. Please try again.";

async function register(data: unknown): Promise<string | null> {
  try {
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (response.ok) return null;

    const result: { error?: string } = await response.json();
    return result.error ?? GENERIC_ERROR;
  } catch {
    return GENERIC_ERROR;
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
    const failure = await register(data);
    setPending(false);

    if (failure) return setError(failure);
    router.push("/sign-in?registered=1");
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
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Creating account..." : "Create account"}
      </Button>
    </form>
  );
}
