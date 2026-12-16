import { Resend } from "resend";

// Resend's test sender only delivers to the address that owns the Resend account.
const DEFAULT_FROM = "DevStash <onboarding@resend.dev>";

interface LinkEmail {
  to: string;
  subject: string;
  intro: string;
  linkLabel: string;
  url: string;
  footer: string;
}

// Resend's test sender can't reach other inboxes, so locally the link is printed to the
// terminal instead and can be opened by hand. Never in production: links are credentials.
function logLinkForDevelopment(to: string, subject: string, url: string) {
  if (process.env.NODE_ENV === "production") return;
  console.warn(`[dev] Email not delivered. "${subject}" for ${to}: ${url}`);
}

async function sendLinkEmail({ to, subject, intro, linkLabel, url, footer }: LinkEmail) {
  // Created here so that a missing key doesn't break the build.
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    logLinkForDevelopment(to, subject, url);
    throw new Error("RESEND_API_KEY is not set");
  }

  const { error } = await new Resend(apiKey).emails.send({
    from: process.env.EMAIL_FROM || DEFAULT_FROM,
    to,
    subject,
    text: `${intro}\n\n${url}\n\n${footer}`,
    html: `<p>${intro}</p><p><a href="${url}">${linkLabel}</a></p><p>${footer}</p>`,
  });

  if (error) {
    logLinkForDevelopment(to, subject, url);
    throw new Error(`Resend: ${error.message}`);
  }
}

export function sendVerificationEmail(to: string, url: string) {
  return sendLinkEmail({
    to,
    url,
    subject: "Verify your DevStash email",
    intro: "Confirm your email address to start using DevStash.",
    linkLabel: "Verify email",
    footer: "The link expires in 24 hours. If you didn't create an account, ignore this email.",
  });
}

export function sendPasswordResetEmail(to: string, url: string) {
  return sendLinkEmail({
    to,
    url,
    subject: "Reset your DevStash password",
    intro: "Choose a new password for your DevStash account.",
    linkLabel: "Reset password",
    footer: "The link expires in 1 hour. If you didn't ask for this, ignore this email.",
  });
}
