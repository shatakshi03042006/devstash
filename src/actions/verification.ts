"use server";

import { headers } from "next/headers";
import { z } from "zod";

import { emailSchema } from "@/lib/auth-schemas";
import { isEmailVerificationEnabled } from "@/lib/email-verification-flag";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit, tooManyAttemptsMessage } from "@/lib/rate-limit";
import { sendVerification, wasSentRecently } from "@/lib/verification";

export interface ResendState {
  message?: string;
}

// The same reply whether or not the account exists, so addresses can't be probed.
const SENT_MESSAGE = "If that account needs verifying, a new link is on its way.";

export async function resendVerification(
  _state: ResendState,
  formData: FormData,
): Promise<ResendState> {
  if (!isEmailVerificationEnabled()) return { message: "Email verification is turned off." };

  const parsed = z.object({ email: emailSchema }).safeParse({ email: formData.get("email") });
  if (!parsed.success) return { message: parsed.error.issues[0].message };

  const { email } = parsed.data;

  const limit = await rateLimit("resendVerification", `${getClientIp(await headers())}:${email}`);
  if (!limit.success) return { message: tooManyAttemptsMessage(limit.reset) };

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { passwordHash: true, emailVerified: true },
    });
    const needsLink = user?.passwordHash && !user.emailVerified;
    if (needsLink && !(await wasSentRecently(email))) await sendVerification(email);
  } catch (error) {
    console.error("Resending verification failed", error);
  }

  return { message: SENT_MESSAGE };
}
