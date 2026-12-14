"use server";

import { AuthError, CredentialsSignin } from "next-auth";

import { signIn, signOut } from "@/auth";
import { signInSchema } from "@/lib/auth-schemas";
import { LOGIN_LIMITED_MESSAGE } from "@/lib/rate-limit";

export interface SignInState {
  error?: string;
  email?: string;
  unverified?: boolean;
}

// Auth.js only follows redirects that stay on this site.
function redirectTarget(formData: FormData) {
  const callbackUrl = formData.get("callbackUrl");
  return typeof callbackUrl === "string" && callbackUrl ? callbackUrl : "/dashboard";
}

export async function signInWithCredentials(
  _state: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const email = String(formData.get("email") ?? "");
  const parsed = signInSchema.safeParse({ email, password: formData.get("password") });
  if (!parsed.success) return { email, error: parsed.error.issues[0].message };

  try {
    await signIn("credentials", { ...parsed.data, redirectTo: redirectTarget(formData) });
  } catch (error) {
    // A successful sign-in throws a redirect, which has to be re-thrown.
    if (!(error instanceof AuthError)) throw error;
    if (error instanceof CredentialsSignin && error.code === "too_many_attempts") {
      return { email, error: LOGIN_LIMITED_MESSAGE };
    }
    if (error instanceof CredentialsSignin && error.code === "email_not_verified") {
      return { email, unverified: true, error: "Verify your email before signing in." };
    }
    return {
      email,
      error:
        error.type === "CredentialsSignin"
          ? "Invalid email or password"
          : "Something went wrong. Please try again.",
    };
  }

  return {};
}

export async function signInWithGitHub(formData: FormData) {
  await signIn("github", { redirectTo: redirectTarget(formData) });
}

export async function signOutUser() {
  await signOut({ redirectTo: "/sign-in" });
}
