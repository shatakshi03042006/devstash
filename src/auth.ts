import { PrismaAdapter } from "@auth/prisma-adapter";
import { compare } from "bcryptjs";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";

import authConfig, { credentialFields } from "@/auth.config";
import { signInSchema } from "@/lib/auth-schemas";
import { isEmailVerificationEnabled } from "@/lib/email-verification-flag";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

class EmailNotVerifiedError extends CredentialsSignin {
  code = "email_not_verified";
}

class TooManyAttemptsError extends CredentialsSignin {
  code = "too_many_attempts";
}

async function authorizeCredentials(credentials: Partial<Record<string, unknown>>, request: Request) {
  const parsed = signInSchema.safeParse(credentials);
  if (!parsed.success) return null;

  // Here, not in the sign-in form, so posting straight to the Auth.js endpoint is limited too.
  const key = `${getClientIp(request.headers)}:${parsed.data.email}`;
  if (!(await rateLimit("login", key)).success) throw new TooManyAttemptsError();

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  // Users who signed up through GitHub have no password.
  if (!user?.passwordHash) return null;
  if (!(await compare(parsed.data.password, user.passwordHash))) return null;

  // Checked after the password, so only the account owner learns this.
  if (isEmailVerificationEnabled() && !user.emailVerified) throw new EmailNotVerifiedError();

  return { id: user.id, name: user.name, email: user.email, image: user.image };
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [GitHub, Credentials({ credentials: credentialFields, authorize: authorizeCredentials })],
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  callbacks: {
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      return session;
    },
  },
});
