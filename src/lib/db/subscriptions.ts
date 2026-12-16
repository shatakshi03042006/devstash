import { prisma } from "@/lib/prisma";
import { hasProAccess } from "@/lib/usage-limits";

// Pro status comes from the subscription record, never from a flag on the user.
export async function isProUser(userId: string) {
  const subscription = await prisma.subscription.findFirst({
    where: { userId, status: { in: ["ACTIVE", "TRIALING"] } },
    orderBy: { currentPeriodEnd: "desc" },
    select: { status: true, currentPeriodEnd: true },
  });
  return hasProAccess(subscription);
}
