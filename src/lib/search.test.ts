import { describe, expect, it } from "vitest";

import { PREVIEW_LENGTH, toPreview } from "@/lib/search";

const empty = { description: null, content: null, url: null };

describe("toPreview", () => {
  it("prefers the description, then the content, then the URL", () => {
    expect(toPreview({ description: "d", content: "c", url: "u" })).toBe("d");
    expect(toPreview({ ...empty, content: "c", url: "u" })).toBe("c");
    expect(toPreview({ ...empty, url: "https://example.com" })).toBe("https://example.com");
    expect(toPreview(empty)).toBe("");
  });

  it("collapses whitespace onto one line", () => {
    expect(toPreview({ ...empty, content: "  a\n\n  b\tc  " })).toBe("a b c");
  });

  it("truncates long text with an ellipsis", () => {
    const preview = toPreview({ ...empty, content: "x".repeat(500) });

    expect(preview).toHaveLength(PREVIEW_LENGTH + 1);
    expect(preview.endsWith("…")).toBe(true);
  });
});
