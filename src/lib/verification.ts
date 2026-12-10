import { createHash, randomBytes } from "node:crypto";

import { getAppUrl } from "@/lib/app-url";
import { sendVerificationEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";

const TOKEN_LIFETIME_MS = 24 * 60 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;

export type VerificationResult = "verified" | "expired" | "invalid";

// Only the hash is stored, so a database leak doesn't expose usable links.
function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

// Replaces any earlier link for this address.
export async function sendVerification(email: string) {
  const token = randomBytes(32).toString("hex");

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
  if (!record) return "invalid";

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
