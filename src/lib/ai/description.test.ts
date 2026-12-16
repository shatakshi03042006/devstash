import { describe, expect, it } from "vitest";

import {
  buildDescriptionPrompt,
  descriptionInputSchema,
  MAX_CONTENT_CHARS,
  parseDescription,
} from "@/lib/ai/description";

const parse = (input: object) => descriptionInputSchema.parse({ type: "snippet", ...input });

describe("descriptionInputSchema", () => {
  it("needs a title, content or URL", () => {
    const result = descriptionInputSchema.safeParse({ type: "note", tags: "a" });
    expect(result.success).toBe(false);
  });

  it("accepts a title alone", () => {
    expect(descriptionInputSchema.safeParse({ type: "link", title: "Docs" }).success).toBe(true);
  });

  it("rejects unknown types", () => {
    expect(descriptionInputSchema.safeParse({ type: "file", title: "x" }).success).toBe(false);
  });
});

describe("buildDescriptionPrompt", () => {
  it("includes only the fields that have values", () => {
    expect(buildDescriptionPrompt(parse({ title: "Hook" }))).toBe(
      'Type: snippet\nTitle: Hook\nReply in JSON: {"description": "..."}',
    );
  });

  it("always mentions JSON, which json_object mode requires in the input", () => {
    expect(buildDescriptionPrompt(parse({ content: "x" }))).toContain("JSON");
  });

  it("truncates the content", () => {
    const prompt = buildDescriptionPrompt(parse({ content: "x".repeat(MAX_CONTENT_CHARS + 500) }));
    expect(prompt.match(/x/g)).toHaveLength(MAX_CONTENT_CHARS);
  });

  it("leaves out the language for types without one", () => {
    expect(buildDescriptionPrompt(parse({ type: "note", title: "n", language: "ts" }))).not.toContain("Language");
  });
});

describe("parseDescription", () => {
  it("reads the description field", () => {
    expect(parseDescription('{"description":" A hook\\n that debounces. "}')).toBe("A hook that debounces.");
  });

  it("accepts a bare string", () => {
    expect(parseDescription('"Short."')).toBe("Short.");
  });

  it("returns null for unusable output", () => {
    expect(parseDescription("not json")).toBeNull();
    expect(parseDescription('{"other":1}')).toBeNull();
    expect(parseDescription('{"description":"  "}')).toBeNull();
  });
});
