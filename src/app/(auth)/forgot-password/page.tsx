import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/components/auth/AuthCard";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = { title: "Forgot password - DevStash" };

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Forgot password" description="We'll email you a link to set a new one">
      <ForgotPasswordForm />
      <Link href="/sign-in" className="text-center text-muted-foreground underline underline-offset-4">
        Back to sign in
      </Link>
    </AuthCard>
  );
}
