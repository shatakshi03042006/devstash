import Link from "next/link";

export function InvalidResetLink() {
  return (
    <p role="alert" className="text-sm text-destructive">
      This reset link is invalid, expired or already used.{" "}
      <Link href="/forgot-password" className="text-foreground underline underline-offset-4">
        Request a new one
      </Link>
    </p>
  );
}
