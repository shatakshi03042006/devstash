// Taken from configuration, never from request headers, so emailed links can't be redirected.
export function getAppUrl() {
  if (process.env.APP_URL) return process.env.APP_URL;

  const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercelDomain) return `https://${vercelDomain}`;

  return "http://localhost:3000";
}
