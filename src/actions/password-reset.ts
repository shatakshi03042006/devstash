"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";

import { emailSchema, resetPasswordSchema } from "@/lib/auth-schemas";
import { sendPasswordReset, setNewPassword } from "@/lib/password-reset";
import { getClientIp, rateLimit, tooManyAttemptsMessage } from "@/lib/rate-limit";

export interface ForgotPasswordState {
  message?: string;
  error?: string;
}

export interface ResetPasswordState {
  error?: string;
  linkExpired?: boolean;
}

// The same reply whether or not the account exists, so addresses can't be probed.
const SENT_MESSAGE = "If an account with a password exists for that email, a reset link is on its way.";

export async function requestPasswordReset(
  _state: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const parsed = z.object({ email: emailSchema }).safeParse({ email: formData.get("email") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const limit = await rateLimit("forgotPassword", getClientIp(await headers()));
  if (!limit.success) return { error: tooManyAttemptsMessage(limit.reset) };

  // Sent after the response, so timing doesn't reveal whether the account exists.
  after(async () => {
    try {
      await sendPasswordReset(parsed.data.email);
    } catch (error) {
      console.error("Sending the password reset email failed", error);
    }
  });

  return { message: SENT_MESSAGE };
}

export async function resetPassword(
  _state: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const parsed = resetPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const limit = await rateLimit("resetPassword", getClientIp(await headers()));
  if (!limit.success) return { error: tooManyAttemptsMessage(limit.reset) };

  try {
    const changed = await setNewPassword(parsed.data.token, parsed.data.password);
    if (!changed) return { linkExpired: true };
  } catch (error) {
    console.error("Resetting the password failed", error);
    return { error: "Something went wrong. Please try again." };
  }

  redirect("/sign-in?reset=success");
}
