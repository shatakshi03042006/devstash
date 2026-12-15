import { z } from "zod";

// Types that can be created from the New Item dialog.
export const CREATABLE_TYPE_KEYS = ["snippet", "prompt", "command", "note", "link"] as const;
export type CreatableTypeKey = (typeof CREATABLE_TYPE_KEYS)[number];

export const MAX_TAGS = 10;

// Empty form fields arrive as "" and are stored as null.
const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => value || undefined)
    .optional();

const tagList = z
  .string()
  .default("")
  .transform((value) => [
    ...new Set(
      value
        .split(",")
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean),
    ),
  ])
  .pipe(
    z
      .array(z.string().max(30, "Tags must be 30 characters or fewer"))
      .max(MAX_TAGS, `Use at most ${MAX_TAGS} tags`),
  );

const base = {
  title: z.string().trim().min(1, "Title is required").max(200, "Title is too long"),
  description: optionalText(2000, "Description is too long"),
  tags: tagList,
};

const textFields = {
  ...base,
  content: z.string().trim().min(1, "Content is required").max(100_000, "Content is too long"),
  language: optionalText(50, "Language is too long"),
};

const noteFields = { ...base, content: textFields.content };

const url = z
  .string()
  .trim()
  .min(1, "URL is required")
  .max(2048, "URL is too long")
  .refine((value) => {
    try {
      const { protocol } = new URL(value);
      return protocol === "http:" || protocol === "https:";
    } catch {
      return false;
    }
  }, "Enter a valid http or https URL");

export const createItemSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("snippet"), ...textFields }),
  z.object({ type: z.literal("command"), ...textFields }),
  z.object({ type: z.literal("prompt"), ...noteFields }),
  z.object({ type: z.literal("note"), ...noteFields }),
  z.object({ type: z.literal("link"), ...base, url }),
]);

export type CreateItemInput = z.infer<typeof createItemSchema>;
