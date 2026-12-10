import { hash } from "bcryptjs";

import { getAppUrl } from "@/lib/app-url";
import { sendPasswordResetEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { createToken, hashToken, PASSWORD_RESET_PREFIX } from "@/lib/tokens";

const TOKEN_LIFETIME_MS = 60 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;

function findValidToken(token: string) {
  return prisma.verificationToken.findFirst({
    where: {
      token: hashToken(token),
      identifier: { startsWith: PASSWORD_RESET_PREFIX },
      expires: { gt: new Date() },
    },
  });
}

export async function isResetTokenValid(token: string) {
  return (await findValidToken(token)) !== null;
}

// Does nothing for unknown addresses, GitHub-only accounts, or repeat requests.
export async function sendPasswordReset(email: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { passwordHash: true },
  });
  if (!user?.passwordHash) return;

  const identifier = PASSWORD_RESET_PREFIX + email;
  const sentAfter = Date.now() - RESEND_COOLDOWN_MS;
  const recent = await prisma.verificationToken.findFirst({
    where: { identifier, expires: { gt: new Date(sentAfter + TOKEN_LIFETIME_MS) } },
  });
  if (recent) return;

  const token = createToken();
  await prisma.$transaction([
    prisma.verificationToken.deleteMany({ where: { identifier } }),
    prisma.verificationToken.create({
      data: {
        identifier,
        token: hashToken(token),
        expires: new Date(Date.now() + TOKEN_LIFETIME_MS),
      },
    }),
  ]);

  const url = new URL("/reset-password", getAppUrl());
  url.searchParams.set("token", token);
  await sendPasswordResetEmail(email, url.toString());
}

// Returns false if the link is invalid, expired or already used.
export async function setNewPassword(token: string, password: string) {
  const record = await findValidToken(token);
  if (!record) return false;

  const passwordHash = await hash(password, 12);
  const email = record.identifier.slice(PASSWORD_RESET_PREFIX.length);

  return prisma.$transaction(async (tx) => {
    // Deleting first means two requests can't both use the same link.
    const { count } = await tx.verificationToken.deleteMany({ where: { token: record.token } });
    if (count === 0) return false;

    await tx.user.update({ where: { email }, data: { passwordHash } });
    // Opening the link proves they own the address.
    await tx.user.updateMany({
      where: { email, emailVerified: null },
      data: { emailVerified: new Date() },
    });
    return true;
  });
}
