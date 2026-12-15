import NextAuth from "next-auth";
import { NextResponse } from "next/server";

import authConfig from "@/auth.config";

const { auth } = NextAuth(authConfig);

const GUEST_PATHS = ["/sign-in", "/register"];

export const proxy = auth((request) => {
  const { pathname, origin, href } = request.nextUrl;

  // Signing in again while signed in fails if the account belongs to another user.
  if (GUEST_PATHS.includes(pathname)) {
    if (request.auth) return NextResponse.redirect(new URL("/dashboard", origin));
    return;
  }

  if (request.auth) return;

  const signInUrl = new URL("/sign-in", origin);
  signInUrl.searchParams.set("callbackUrl", href);
  return NextResponse.redirect(signInUrl);
});

export const config = {
  matcher: ["/dashboard/:path*", "/items/:path*", "/collections/:path*", "/profile", "/settings", "/sign-in", "/register"],
};
