import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  // When the window resets, in milliseconds since the epoch.
  reset: number;
}

const LIMITS = {
  login: { attempts: 5, window: "15 m" },
  register: { attempts: 3, window: "1 h" },
  forgotPassword: { attempts: 3, window: "1 h" },
  resetPassword: { attempts: 5, window: "15 m" },
  resendVerification: { attempts: 3, window: "15 m" },
  ai: { attempts: 20, window: "1 h" },
} as const;

export type RateLimitName = keyof typeof LIMITS;

const limiters = new Map<RateLimitName, Ratelimit>();

function getLimiter(name: RateLimitName) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  // Not configured, e.g. in local development: limiting is skipped.
  if (!url || !token) return null;

  let limiter = limiters.get(name);
  if (!limiter) {
    const { attempts, window } = LIMITS[name];
    limiter = new Ratelimit({
      redis: new Redis({ url, token }),
      limiter: Ratelimit.slidingWindow(attempts, window),
      prefix: `ratelimit:${name}`,
    });
    limiters.set(name, limiter);
  }

  return limiter;
}

// Fails open: if Upstash is missing or unreachable, the request is allowed.
export async function rateLimit(name: RateLimitName, key: string): Promise<RateLimitResult> {
  const allowed = { success: true, remaining: LIMITS[name].attempts, reset: 0 };

  try {
    const limiter = getLimiter(name);
    if (!limiter) return allowed;

    const { success, remaining, reset } = await limiter.limit(key);
    return { success, remaining, reset };
  } catch (error) {
    console.error(`Rate limiting "${name}" failed, allowing the request`, error);
    return allowed;
  }
}

// On Vercel the first address in x-forwarded-for is the client.
export function getClientIp(headers: Headers) {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip") || "unknown";
}

export function retryAfterSeconds(reset: number) {
  return Math.max(1, Math.ceil((reset - Date.now()) / 1000));
}

export function tooManyAttemptsMessage(reset: number) {
  const minutes = Math.ceil(retryAfterSeconds(reset) / 60);
  return `Too many attempts. Please try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`;
}

// The sign-in error carries no timing, so the message names the whole window.
export const LOGIN_LIMITED_MESSAGE = "Too many sign-in attempts. Please try again in 15 minutes.";
