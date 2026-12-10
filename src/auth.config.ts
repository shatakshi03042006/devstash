import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";

export const credentialFields = {
  email: { label: "Email", type: "email" },
  password: { label: "Password", type: "password" },
};

// Edge-compatible: no database or bcrypt here, because the proxy imports this file.
export default {
  pages: { signIn: "/sign-in" },
  // auth.ts replaces this placeholder with the real password check.
  providers: [GitHub, Credentials({ credentials: credentialFields, authorize: () => null })],
} satisfies NextAuthConfig;
