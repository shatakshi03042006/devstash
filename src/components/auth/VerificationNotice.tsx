import { ResendVerificationForm } from "@/components/auth/ResendVerificationForm";
import { Notice } from "@/components/shared/Notice";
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
      <Notice variant="success">
        {SUCCESS[status]}
      </Notice>
    );
  }

  if (!PROBLEMS[status]) return null;

  return (
    <>
      <Notice variant="error">
        {PROBLEMS[status]}
      </Notice>
      {isEmailVerificationEnabled() && <ResendVerificationForm />}
    </>
  );
}
