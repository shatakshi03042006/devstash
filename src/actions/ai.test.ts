import { beforeEach, describe, expect, it, vi } from "vitest";

const { isPro, limit, create, findItem } = vi.hoisted(() => ({
  findItem: vi.fn(),
  isPro: vi.fn(),
  limit: vi.fn(),
  create: vi.fn(),
}));

vi.mock("@/lib/db/current-user", () => ({ getUserId: vi.fn().mockResolvedValue("user_1") }));
vi.mock("@/lib/db/items", () => ({ getItemById: findItem }));
vi.mock("@/lib/db/subscriptions", () => ({ isProUser: isPro }));
vi.mock("@/lib/rate-limit", () => ({
  rateLimit: limit,
  tooManyAttemptsMessage: () => "Too many attempts. Please try again in 5 minutes.",
}));
vi.mock("@/lib/openai", () => ({
  AI_MODEL: "test-model",
  getOpenAI: () => ({ responses: { create } }),
}));

import { explainCode, generateAutoTags, generateDescription } from "@/actions/ai";

const input = { type: "snippet", title: "Hook", content: "code" };

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  isPro.mockResolvedValue(true);
  limit.mockResolvedValue({ success: true, remaining: 19, reset: 0 });
});

describe("generateDescription", () => {
  it("rejects input with nothing to describe", async () => {
    expect(await generateDescription({ type: "note" })).toEqual({
      error: "Add a title, content or URL first.",
    });
    expect(create).not.toHaveBeenCalled();
  });

  it("is Pro only, checked before the rate limit and the model", async () => {
    isPro.mockResolvedValue(false);

    expect(await generateDescription(input)).toEqual({ error: "AI features are part of Pro." });
    expect(limit).not.toHaveBeenCalled();
    expect(create).not.toHaveBeenCalled();
  });

  it("reports the rate limit", async () => {
    limit.mockResolvedValue({ success: false, remaining: 0, reset: Date.now() + 300_000 });

    expect(await generateDescription(input)).toEqual({
      error: "Too many attempts. Please try again in 5 minutes.",
    });
    expect(create).not.toHaveBeenCalled();
  });

  it("returns the generated description", async () => {
    create.mockResolvedValue({ output_text: '{"description":"Debounces a value."}' });

    expect(await generateDescription(input)).toEqual({ description: "Debounces a value." });
    expect(limit).toHaveBeenCalledWith("ai", "user_1");
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ model: "test-model", input: expect.stringContaining("Title: Hook") }),
    );
  });

  it("reports unusable model output", async () => {
    create.mockResolvedValue({ output_text: "" });

    expect(await generateDescription(input)).toEqual({
      error: "Couldn't generate a description. Please try again.",
    });
  });

  it("hides provider errors", async () => {
    create.mockRejectedValue(new Error("429 secret detail"));

    expect(await generateDescription(input)).toEqual({ error: "AI is busy. Please try again." });
  });
});

describe("explainCode", () => {
  const snippet = { typeKey: "snippet", title: "Hook", content: "const a = 1;", language: "typescript" };

  it("rejects an item that isn't found", async () => {
    findItem.mockResolvedValue(null);

    expect(await explainCode("item_1")).toEqual({ error: "Item not found." });
    expect(create).not.toHaveBeenCalled();
  });

  it("rejects an invalid id without loading anything", async () => {
    expect(await explainCode("")).toEqual({ error: "Item not found." });
    expect(findItem).not.toHaveBeenCalled();
  });

  it("only explains snippets and commands", async () => {
    findItem.mockResolvedValue({ ...snippet, typeKey: "note" });

    expect(await explainCode("item_1")).toEqual({ error: "Only snippets and commands can be explained." });
    expect(create).not.toHaveBeenCalled();
  });

  it("is Pro only", async () => {
    findItem.mockResolvedValue(snippet);
    isPro.mockResolvedValue(false);

    expect(await explainCode("item_1")).toEqual({ error: "AI features are part of Pro." });
    expect(create).not.toHaveBeenCalled();
  });

  it("reports the rate limit", async () => {
    findItem.mockResolvedValue(snippet);
    limit.mockResolvedValue({ success: false, remaining: 0, reset: Date.now() + 300_000 });

    expect(await explainCode("item_1")).toEqual({
      error: "Too many attempts. Please try again in 5 minutes.",
    });
  });

  it("returns the explanation for the stored code", async () => {
    findItem.mockResolvedValue(snippet);
    create.mockResolvedValue({ output_text: "  It declares a constant.  " });

    expect(await explainCode("item_1")).toEqual({ explanation: "It declares a constant." });
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ input: expect.stringContaining("const a = 1;") }),
    );
  });

  it("reports an empty reply", async () => {
    findItem.mockResolvedValue(snippet);
    create.mockResolvedValue({ output_text: "  " });

    expect(await explainCode("item_1")).toEqual({
      error: "Couldn't generate an explanation. Please try again.",
    });
  });

  it("hides provider errors", async () => {
    findItem.mockResolvedValue(snippet);
    create.mockRejectedValue(new Error("secret"));

    expect(await explainCode("item_1")).toEqual({ error: "AI is busy. Please try again." });
  });
});

describe("generateAutoTags", () => {
  it("rejects input with nothing to tag", async () => {
    expect(await generateAutoTags({ type: "note" })).toEqual({ error: "Add a title, content or URL first." });
    expect(create).not.toHaveBeenCalled();
  });

  it("is Pro only, checked before the rate limit and the model", async () => {
    isPro.mockResolvedValue(false);

    expect(await generateAutoTags(input)).toEqual({ error: "AI features are part of Pro." });
    expect(limit).not.toHaveBeenCalled();
    expect(create).not.toHaveBeenCalled();
  });

  it("reports the rate limit", async () => {
    limit.mockResolvedValue({ success: false, remaining: 0, reset: Date.now() + 300_000 });

    expect(await generateAutoTags(input)).toEqual({
      error: "Too many attempts. Please try again in 5 minutes.",
    });
  });

  it("returns normalized tags that the item doesn't have yet", async () => {
    create.mockResolvedValue({ output_text: '{"tags":["React","Hooks","debounce"]}' });

    expect(await generateAutoTags({ ...input, tags: "hooks" })).toEqual({ tags: ["react", "debounce"] });
    expect(limit).toHaveBeenCalledWith("ai", "user_1");
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ input: expect.stringContaining("Existing tags: hooks") }),
    );
  });

  it("reports when there is nothing new to suggest", async () => {
    create.mockResolvedValue({ output_text: "[]" });

    expect(await generateAutoTags(input)).toEqual({ error: "No new tags to suggest for this item." });
  });

  it("hides provider errors", async () => {
    create.mockRejectedValue(new Error("secret"));

    expect(await generateAutoTags(input)).toEqual({ error: "AI is busy. Please try again." });
  });
});
