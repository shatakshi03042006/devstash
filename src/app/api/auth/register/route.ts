import { hash } from "bcryptjs";

import { Prisma } from "@/generated/prisma/client";
import { registerSchema } from "@/lib/auth-schemas";
import { isEmailVerificationEnabled } from "@/lib/email-verification-flag";
import { prisma } from "@/lib/prisma";
import {
  getClientIp,
  rateLimit,
  retryAfterSeconds,
  tooManyAttemptsMessage,
} from "@/lib/rate-limit";
import { sendVerification } from "@/lib/verification";

function failure(error: string, status: number) {
  return Response.json({ success: false, error }, { status });
}

// The account exists either way; the user can ask for another email from the sign-in page.
async function trySendVerification(email: string) {
  try {
    await sendVerification(email);
    return true;
  } catch (error) {
    console.error("Sending the verification email failed", error);
    return false;
  }
}

export async function POST(request: Request) {
  const limit = await rateLimit("register", getClientIp(request.headers));
  if (!limit.success) {
    return Response.json(
      { success: false, error: tooManyAttemptsMessage(limit.reset) },
      {
        status: 429,
        headers: { "Retry-After": String(retryAfterSeconds(limit.reset)) },
      },
    );
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return failure(body ? parsed.error.issues[0].message : "Send the sign-up details as JSON.", 400);
  }

  const { name, email, password } = parsed.data;

  try {
    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true, emailVerified: true },
    });

    const verificationRequired = isEmailVerificationEnabled();
    const passwordHash = await hash(password, 12);
    const select = { id: true, name: true, email: true } as const;

    let user;
    if (existing && (existing.emailVerified || !verificationRequired)) {
      return failure("A user with this email already exists", 409);
    } else if (existing) {
      // Nobody has proven they own this address yet, so the person registering now replaces
      // the earlier attempt. Otherwise someone could claim an address with a password of
      // their choosing and keep it after the real owner verifies it.
      user = await prisma.user.update({
        where: { id: existing.id },
        data: { name, passwordHash },
        select,
      });
    } else {
      user = await prisma.user.create({
        data: {
          name,
          email,
          passwordHash,
          // Saved as verified when the check is off, so turning it on later locks nobody out.
          emailVerified: verificationRequired ? null : new Date(),
        },
        select,
      });
    }

    const emailSent =
      verificationRequired && (await trySendVerification(email));
    const data = { ...user, verificationRequired, emailSent };

    return Response.json({ success: true, data }, { status: 201 });
  } catch (error) {
    // Another request registered the same email after the check above.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return failure("A user with this email already exists", 409);
    }

    console.error("Registration failed", error);
    return failure("Something went wrong. Please try again.", 500);
  }
}
