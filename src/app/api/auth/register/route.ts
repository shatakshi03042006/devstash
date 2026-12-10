import { hash } from "bcryptjs";

import { Prisma } from "@/generated/prisma/client";
import { registerSchema } from "@/lib/auth-schemas";
import { prisma } from "@/lib/prisma";

function failure(error: string, status: number) {
  return Response.json({ success: false, error }, { status });
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) return failure(parsed.error.issues[0].message, 400);

  const { name, email, password } = parsed.data;

  try {
    const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (existing) return failure("A user with this email already exists", 409);

    const user = await prisma.user.create({
      data: { name, email, passwordHash: await hash(password, 12) },
      select: { id: true, name: true, email: true },
    });

    return Response.json({ success: true, data: user }, { status: 201 });
  } catch (error) {
    // Another request registered the same email after the check above.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return failure("A user with this email already exists", 409);
    }

    console.error("Registration failed", error);
    return failure("Something went wrong. Please try again.", 500);
  }
}
