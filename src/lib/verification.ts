import { getAppUrl } from "@/lib/app-url";
import { sendVerificationEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { createToken, hashToken, PASSWORD_RESET_PREFIX } from "@/lib/tokens";

const TOKEN_LIFETIME_MS = 24 * 60 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;

export type VerificationResult = "verified" | "expired" | "invalid";

// Replaces any earlier link for this address.
export async function sendVerification(email: string) {
  const token = createToken();

  await prisma.$transaction([
    prisma.verificationToken.deleteMany({ where: { identifier: email } }),
    prisma.verificationToken.create({
      data: {
        identifier: email,
        token: hashToken(token),
        expires: new Date(Date.now() + TOKEN_LIFETIME_MS),
      },
    }),
  ]);

  const url = new URL("/api/auth/verify-email", getAppUrl());
  url.searchParams.set("token", token);
  await sendVerificationEmail(email, url.toString());
}

export async function wasSentRecently(email: string) {
  const sentAfter = Date.now() - RESEND_COOLDOWN_MS;
  const recent = await prisma.verificationToken.findFirst({
    where: { identifier: email, expires: { gt: new Date(sentAfter + TOKEN_LIFETIME_MS) } },
  });

  return recent !== null;
}

export async function verifyEmail(token: string): Promise<VerificationResult> {
  const where = { token: hashToken(token) };
  const record = await prisma.verificationToken.findUnique({ where });
  if (!record || record.identifier.startsWith(PASSWORD_RESET_PREFIX)) return "invalid";

  if (record.expires < new Date()) {
    await prisma.verificationToken.deleteMany({ where });
    return "expired";
  }

  await prisma.$transaction([
    prisma.user.updateMany({
      where: { email: record.identifier },
      data: { emailVerified: new Date() },
    }),
    prisma.verificationToken.deleteMany({ where }),
  ]);

  return "verified";
}
