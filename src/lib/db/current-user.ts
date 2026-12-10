import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/auth";

// Cached so that one render reads the session once.
export const getUserId = cache(async () => {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");

  return session.user.id;
});
