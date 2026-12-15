import { describe, expect, it } from "vitest";

import { createItemSchema } from "@/lib/item-schemas";

describe("createItemSchema", () => {
  it("accepts a snippet and normalizes tags and empty fields", () => {
    const result = createItemSchema.safeParse({
      type: "snippet",
      title: "  Hook  ",
      description: "",
      content: "const a = 1;",
      language: "",
      tags: " React, hooks ,react,, ",
    });

    expect(result.success && result.data).toMatchObject({
      title: "Hook",
      description: undefined,
      language: undefined,
      tags: ["react", "hooks"],
    });
  });

  it("requires a title", () => {
    const result = createItemSchema.safeParse({ type: "note", title: " ", content: "x" });
    expect(result.error?.issues[0].message).toBe("Title is required");
  });

  it("requires content for text types", () => {
    const result = createItemSchema.safeParse({ type: "prompt", title: "T", content: "" });
    expect(result.error?.issues[0].message).toBe("Content is required");
  });

  it("requires a URL for links and rejects other protocols", () => {
    expect(createItemSchema.safeParse({ type: "link", title: "T" }).success).toBe(false);
    const result = createItemSchema.safeParse({ type: "link", title: "T", url: "javascript:alert(1)" });
    expect(result.error?.issues[0].message).toBe("Enter a valid http or https URL");
    expect(
      createItemSchema.safeParse({ type: "link", title: "T", url: "https://example.com" }).success,
    ).toBe(true);
  });

  it("rejects types that can't be created here", () => {
    expect(createItemSchema.safeParse({ type: "file", title: "T" }).success).toBe(false);
  });

  it("limits the number of tags", () => {
    const tags = Array.from({ length: 11 }, (_, i) => `t${i}`).join(",");
    const result = createItemSchema.safeParse({ type: "note", title: "T", content: "x", tags });
    expect(result.error?.issues[0].message).toBe("Use at most 10 tags");
  });
});
