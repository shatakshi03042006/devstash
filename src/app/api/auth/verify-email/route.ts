import { NextResponse, type NextRequest } from "next/server";

import { verifyEmail } from "@/lib/verification";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  const result = token ? await verifyEmail(token) : "invalid";

  const signInUrl = new URL("/sign-in", request.nextUrl.origin);
  signInUrl.searchParams.set("verification", result);
  return NextResponse.redirect(signInUrl);
}
