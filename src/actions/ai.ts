"use server";

import { getUserId } from "@/lib/db/current-user";
import { getItemById } from "@/lib/db/items";
import { checkAiAccess } from "@/lib/ai/access";
import {
  buildExplainPrompt,
  cleanExplanation,
  EXPLAIN_INSTRUCTIONS,
  EXPLAIN_TYPES,
  explainInputSchema,
} from "@/lib/ai/explain";
import {
  buildDescriptionPrompt,
  DESCRIPTION_INSTRUCTIONS,
  descriptionInputSchema,
  parseDescription,
} from "@/lib/ai/description";
import { buildTagPrompt, parseTags, splitTags, TAG_INSTRUCTIONS, tagInputSchema } from "@/lib/ai/tags";
import { AI_MODEL } from "@/lib/openai";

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
    const access = await checkAiAccess(userId);
    if ("error" in access) return access;

    const response = await access.client.responses.create({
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

export interface ExplainCodeResult {
  explanation?: string;
  error?: string;
}

// Explains a saved snippet or command. Loads it by id, scoped to the session user.
export async function explainCode(itemId: unknown): Promise<ExplainCodeResult> {
  const userId = await getUserId();

  const parsed = explainInputSchema.safeParse(itemId);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  try {
    const item = await getItemById(parsed.data);
    if (!item) return { error: "Item not found." };
    if (!EXPLAIN_TYPES.includes(item.typeKey) || !item.content) {
      return { error: "Only snippets and commands can be explained." };
    }

    const access = await checkAiAccess(userId);
    if ("error" in access) return access;

    const response = await access.client.responses.create({
      model: AI_MODEL,
      instructions: EXPLAIN_INSTRUCTIONS,
      input: buildExplainPrompt({ ...item, content: item.content }),
      reasoning: { effort: "low" },
      max_output_tokens: 1500,
    });

    const explanation = cleanExplanation(response.output_text);
    if (!explanation) return { error: "Couldn't generate an explanation. Please try again." };
    return { explanation };
  } catch (error) {
    console.error("Explaining the code failed", error);
    return { error: "AI is busy. Please try again." };
  }
}

export interface GenerateAutoTagsResult {
  tags?: string[];
  error?: string;
}

// Suggests tags for the form's current, possibly unsaved, values. Nothing is saved here:
// the user accepts or rejects each suggestion in the form.
export async function generateAutoTags(input: unknown): Promise<GenerateAutoTagsResult> {
  const userId = await getUserId();

  const parsed = tagInputSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  try {
    const access = await checkAiAccess(userId);
    if ("error" in access) return access;

    const response = await access.client.responses.create({
      model: AI_MODEL,
      instructions: TAG_INSTRUCTIONS,
      input: buildTagPrompt(parsed.data),
      text: { format: { type: "json_object" } },
      reasoning: { effort: "low" },
      max_output_tokens: 600,
    });

    const tags = parseTags(response.output_text, splitTags(parsed.data.tags));
    if (tags.length === 0) return { error: "No new tags to suggest for this item." };
    return { tags };
  } catch (error) {
    console.error("Suggesting tags failed", error);
    return { error: "AI is busy. Please try again." };
  }
}
