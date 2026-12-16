"use server";

import { compare, hash } from "bcryptjs";

import { signOut } from "@/auth";
import { changePasswordSchema } from "@/lib/auth-schemas";
import { getUserId } from "@/lib/db/current-user";
import { DEMO_USER_EMAIL } from "@/lib/db/demo-user";
import { prisma } from "@/lib/prisma";
import { rateLimit, tooManyAttemptsMessage } from "@/lib/rate-limit";
import { PASSWORD_RESET_PREFIX } from "@/lib/tokens";

export interface ChangePasswordState {
  error?: string;
  success?: boolean;
}

export interface DeleteAccountState {
  error?: string;
}

export async function changePassword(
  _state: ChangePasswordState,
  formData: FormData,
): Promise<ChangePasswordState> {
  const userId = await getUserId();

  const parsed = changePasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const limit = await rateLimit("changePassword", userId);
  if (!limit.success) return { error: tooManyAttemptsMessage(limit.reset) };

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { passwordHash: true },
    });
    // GitHub accounts have no password to change.
    if (!user?.passwordHash) return { error: "This account has no password." };

    if (!(await compare(parsed.data.currentPassword, user.passwordHash))) {
      return { error: "Current password is incorrect" };
    }

    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: await hash(parsed.data.password, 12) },
    });
  } catch (error) {
    console.error("Changing the password failed", error);
    return { error: "Something went wrong. Please try again." };
  }

  return { success: true };
}

export async function deleteAccount(): Promise<DeleteAccountState> {
  const userId = await getUserId();

  try {
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { email: true },
    });
    // The sample data and the maintenance scripts depend on this account.
    if (user.email === DEMO_USER_EMAIL)
      return { error: "The demo account can't be deleted." };

    await prisma.$transaction([
      prisma.verificationToken.deleteMany({
        where: {
          identifier: { in: [user.email, PASSWORD_RESET_PREFIX + user.email] },
        },
      }),
      // Items go first because they reference the user's custom item types.
      prisma.item.deleteMany({ where: { userId } }),
      // Collections, tags, types and linked accounts are removed by cascade.
      prisma.user.delete({ where: { id: userId } }),
    ]);
  } catch (error) {
    console.error("Deleting the account failed", error);
    return { error: "Something went wrong. Please try again." };
  }

  await signOut({ redirectTo: "/sign-in" });
  return {};
}
