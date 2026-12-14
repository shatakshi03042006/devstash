import { connection } from "next/server";
import { cache } from "react";

import { getUserId } from "@/lib/db/current-user";
import { prisma } from "@/lib/prisma";

export const getProfileUser = cache(async () => {
  await connection();
  const id = await getUserId();

  const { passwordHash, ...user } = await prisma.user.findUniqueOrThrow({
    where: { id },
    select: { name: true, email: true, image: true, createdAt: true, passwordHash: true },
  });

  // The hash itself never leaves this function.
  return { ...user, hasPassword: passwordHash !== null };
});
