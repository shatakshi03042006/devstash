// On unless explicitly turned off, so a missing variable can't silently skip verification.
export function isEmailVerificationEnabled() {
  return process.env.EMAIL_VERIFICATION_ENABLED?.trim().toLowerCase() !== "false";
}
