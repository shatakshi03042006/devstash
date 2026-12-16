import Link from "next/link";
import { Notice } from "@/components/shared/Notice";

export function InvalidResetLink() {
  return (
    <Notice variant="error">
      This reset link is invalid, expired or already used.{" "}
      <Link href="/forgot-password" className="text-foreground underline underline-offset-4">
        Request a new one
      </Link>
    </Notice>
  );
}
