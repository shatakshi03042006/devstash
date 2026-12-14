import Link from "next/link";
import { connection } from "next/server";

import { auth } from "@/auth";
import { UserAvatar } from "@/components/auth/UserAvatar";
import { SidebarUserMenu } from "@/components/dashboard/SidebarUserMenu";

export async function SidebarUser() {
  // Reading the session is per request; this stops Next.js trying to prerender it.
  await connection();
  const session = await auth();
  if (!session?.user) return null;

  const { name, email, image } = session.user;
  const displayName = name || email || "User";

  return (
    <div className="flex items-center gap-2 p-1">
      <Link href="/profile" aria-label="Profile" className="rounded-full">
        <UserAvatar name={displayName} image={image} />
      </Link>
      <SidebarUserMenu name={displayName} email={email ?? ""} />
    </div>
  );
}
