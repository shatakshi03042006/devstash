"use server";

import { getUserId } from "@/lib/db/current-user";
import { isProUser } from "@/lib/db/subscriptions";
import {
  buildDescriptionPrompt,
  DESCRIPTION_INSTRUCTIONS,
  descriptionInputSchema,
  parseDescription,
} from "@/lib/ai/description";
import { AI_MODEL, getOpenAI } from "@/lib/openai";
import { rateLimit, tooManyAttemptsMessage } from "@/lib/rate-limit";

export interface GenerateDescriptionResult {
  description?: string;
  error?: string;
}

// Describes the form's current, possibly unsaved, values in one or two sentences.
export async function generateDescription(input: unknown): Promise<GenerateDescriptionResult> {
  // Redirects to sign-in when signed out, so it stays outside the try block below.
  const userId = await getUserId();

  const parsed = descriptionInputSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  try {
    if (!(await isProUser(userId))) return { error: "AI features are part of Pro." };

    const limit = await rateLimit("ai", userId);
    if (!limit.success) return { error: tooManyAttemptsMessage(limit.reset) };

    const client = getOpenAI();
    if (!client) return { error: "AI isn't available right now." };

    const response = await client.responses.create({
      model: AI_MODEL,
      instructions: DESCRIPTION_INSTRUCTIONS,
      input: buildDescriptionPrompt(parsed.data),
      text: { format: { type: "json_object" } },
      reasoning: { effort: "low" },
      max_output_tokens: 600,
    });

    const description = parseDescription(response.output_text);
    if (!description) return { error: "Couldn't generate a description. Please try again." };
    return { description };
  } catch (error) {
    console.error("Generating the description failed", error);
    return { error: "AI is busy. Please try again." };
  }
}
