import OpenAI from "openai";

// OpenAI lists gpt-5-nano as shut down; its replacement is the default. Override with OPENAI_MODEL.
export const AI_MODEL = process.env.OPENAI_MODEL ?? "gpt-6-luna";

let client: OpenAI | null = null;

// Created on first use so builds and tests without a key still work. Null when not configured.
export function getOpenAI() {
  if (!process.env.OPENAI_API_KEY) return null;
  client ??= new OpenAI({ timeout: 20_000, maxRetries: 1 });
  return client;
}
