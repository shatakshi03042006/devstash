import type { NextAuthConfig } from "next-auth";
import GitHub from "next-auth/providers/github";

// Edge-compatible: no database adapter here, because the proxy imports this file.
export default {
  providers: [GitHub],
} satisfies NextAuthConfig;
