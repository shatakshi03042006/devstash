import { describe, expect, it } from "vitest";

import { buildExplainPrompt, cleanExplanation, MAX_EXPLAIN_CHARS } from "@/lib/ai/explain";

describe("buildExplainPrompt", () => {
  it("includes the type, title, language and code", () => {
    const prompt = buildExplainPrompt({ typeKey: "snippet", title: "Hook", content: "a()", language: "ts" });
    expect(prompt).toBe("Type: snippet\nTitle: Hook\nLanguage: ts\nCode:\n<item>\na()\n</item>");
  });

  it("leaves out a missing language and truncates long code", () => {
    const prompt = buildExplainPrompt({
      typeKey: "command",
      title: "t",
      content: "x".repeat(MAX_EXPLAIN_CHARS + 100),
      language: null,
    });
    expect(prompt).not.toContain("Language");
    expect(prompt.match(/x/g)).toHaveLength(MAX_EXPLAIN_CHARS);
  });
});

describe("cleanExplanation", () => {
  it("trims the reply", () => {
    expect(cleanExplanation("  Hello\n")).toBe("Hello");
  });

  it("returns null when empty", () => {
    expect(cleanExplanation(" \n ")).toBeNull();
  });
});
