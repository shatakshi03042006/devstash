import type OpenAI from "openai";

import { isProUser } from "@/lib/db/subscriptions";
import { getOpenAI } from "@/lib/openai";
import { rateLimit, tooManyAttemptsMessage } from "@/lib/rate-limit";

// The checks every AI action runs, cheapest first: Pro, rate limit, then the client.
export async function checkAiAccess(userId: string): Promise<{ error: string } | { client: OpenAI }> {
  if (!(await isProUser(userId))) return { error: "AI features are part of Pro." };

  const limit = await rateLimit("ai", userId);
  if (!limit.success) return { error: tooManyAttemptsMessage(limit.reset) };

  const client = getOpenAI();
  if (!client) return { error: "AI isn't available right now." };

  return { client };
}
