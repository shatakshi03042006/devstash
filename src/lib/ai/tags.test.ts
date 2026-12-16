import { describe, expect, it } from "vitest";

import {
  buildTagPrompt,
  MAX_SUGGESTED_TAGS,
  MAX_TAG_CONTENT_CHARS,
  parseTags,
  splitTags,
  tagInputSchema,
} from "@/lib/ai/tags";

const parse = (input: object) => tagInputSchema.parse({ type: "snippet", ...input });

describe("tagInputSchema", () => {
  it("needs a title, content or URL", () => {
    expect(tagInputSchema.safeParse({ type: "note" }).success).toBe(false);
  });

  it("accepts a URL alone", () => {
    expect(tagInputSchema.safeParse({ type: "link", url: "https://example.com" }).success).toBe(true);
  });
});

describe("splitTags", () => {
  it("lowercases, trims and drops empty entries", () => {
    expect(splitTags(" React, , Hooks ,")).toEqual(["react", "hooks"]);
  });
});

describe("buildTagPrompt", () => {
  it("includes only the fields that have values", () => {
    expect(buildTagPrompt(parse({ title: "Hook" }))).toBe('Type: snippet\nTitle: Hook\nReply in JSON: {"tags": ["..."]}');
  });

  it("always mentions JSON, which json_object mode requires in the input", () => {
    expect(buildTagPrompt(parse({ content: "x" }))).toContain("JSON");
  });

  it("lists the tags the item already has", () => {
    expect(buildTagPrompt(parse({ title: "Hook", tags: "React, hooks" }))).toContain("Existing tags: react, hooks");
  });

  it("truncates the content", () => {
    const prompt = buildTagPrompt(parse({ content: "x".repeat(MAX_TAG_CONTENT_CHARS + 500) }));
    expect(prompt.match(/x/g)).toHaveLength(MAX_TAG_CONTENT_CHARS);
  });
});

describe("parseTags", () => {
  it("reads the tags field", () => {
    expect(parseTags('{"tags":["React","Hooks"]}')).toEqual(["react", "hooks"]);
  });

  it("reads a bare array", () => {
    expect(parseTags('["a","b"]')).toEqual(["a", "b"]);
  });

  it("normalizes, dedupes and drops tags that are empty, too long or already there", () => {
    const long = "x".repeat(31);
    expect(parseTags(JSON.stringify(["#Next.js", " next.js ", "", long, "react", 7]), ["react"])).toEqual(["next.js"]);
  });

  it("returns at most five tags", () => {
    const tags = parseTags(JSON.stringify(["a", "b", "c", "d", "e", "f", "g"]));
    expect(tags).toHaveLength(MAX_SUGGESTED_TAGS);
  });

  it("leaves room under the ten tag limit", () => {
    const existing = ["1", "2", "3", "4", "5", "6", "7", "8"];
    expect(parseTags('["a","b","c"]', existing)).toEqual(["a", "b"]);
  });

  it("returns an empty list for unusable output", () => {
    expect(parseTags("nope")).toEqual([]);
    expect(parseTags('{"other":1}')).toEqual([]);
  });
});
