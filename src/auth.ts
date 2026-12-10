import { PrismaAdapter } from "@auth/prisma-adapter";
import { compare } from "bcryptjs";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";

import authConfig, { credentialFields } from "@/auth.config";
import { signInSchema } from "@/lib/auth-schemas";
import { prisma } from "@/lib/prisma";

async function authorizeCredentials(credentials: Partial<Record<string, unknown>>) {
  const parsed = signInSchema.safeParse(credentials);
  if (!parsed.success) return null;

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  // Users who signed up through GitHub have no password.
  if (!user?.passwordHash) return null;
  if (!(await compare(parsed.data.password, user.passwordHash))) return null;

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
