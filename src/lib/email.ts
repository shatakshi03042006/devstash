import { Resend } from "resend";

// Resend's test sender only delivers to the address that owns the Resend account.
const DEFAULT_FROM = "DevStash <onboarding@resend.dev>";

export async function sendVerificationEmail(to: string, url: string) {
  // Created here so that a missing key doesn't break the build.
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY is not set");

  const { error } = await new Resend(apiKey).emails.send({
    from: process.env.EMAIL_FROM || DEFAULT_FROM,
    to,
    subject: "Verify your DevStash email",
    text: `Confirm your email address to start using DevStash:\n\n${url}\n\nThe link expires in 24 hours. If you didn't create an account, ignore this email.`,
    html: `<p>Confirm your email address to start using DevStash.</p><p><a href="${url}">Verify email</a></p><p>The link expires in 24 hours. If you didn't create an account, ignore this email.</p>`,
  });

  if (error) throw new Error(`Resend: ${error.message}`);
}
