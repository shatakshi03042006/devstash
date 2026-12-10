import { ResendVerificationForm } from "@/components/auth/ResendVerificationForm";
import { isEmailVerificationEnabled } from "@/lib/email-verification-flag";

interface VerificationNoticeProps {
  registered?: string;
  verification?: string;
}

const SUCCESS: Record<string, string> = {
  ready: "Account created. You can sign in now.",
  sent: "Account created. Check your email and click the link to verify it.",
  verified: "Email verified. You can sign in now.",
};

const PROBLEMS: Record<string, string> = {
  unsent: "Account created, but we couldn't send the verification email.",
  expired: "That verification link has expired.",
  invalid: "That verification link is invalid or has already been used.",
};

export function VerificationNotice({ registered, verification }: VerificationNoticeProps) {
  const status = verification ?? registered ?? "";

  if (SUCCESS[status]) {
    return (
      <p role="status" className="text-sm text-emerald-500">
        {SUCCESS[status]}
      </p>
    );
  }

  if (!PROBLEMS[status]) return null;

  return (
    <>
      <p role="alert" className="text-sm text-destructive">
        {PROBLEMS[status]}
      </p>
      {isEmailVerificationEnabled() && <ResendVerificationForm />}
    </>
  );
}
