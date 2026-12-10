import { createHash, randomBytes } from "node:crypto";

// Both kinds of token share the VerificationToken table; this prefix keeps them apart.
export const PASSWORD_RESET_PREFIX = "password-reset:";

export function createToken() {
  return randomBytes(32).toString("hex");
}

// Only the hash is stored, so a database leak doesn't expose usable links.
export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
