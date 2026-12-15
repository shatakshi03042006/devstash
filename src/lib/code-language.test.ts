import { describe, expect, it } from "vitest";

import { toMonacoLanguage } from "@/lib/code-language";

describe("toMonacoLanguage", () => {
  it("maps short names to Monaco ids", () => {
    expect(toMonacoLanguage("ts")).toBe("typescript");
    expect(toMonacoLanguage(" Bash ")).toBe("shell");
  });

  it("passes other names through", () => {
    expect(toMonacoLanguage("python")).toBe("python");
    expect(toMonacoLanguage("constructor")).toBe("constructor");
  });

  it("falls back to plain text when empty", () => {
    expect(toMonacoLanguage("  ")).toBe("plaintext");
  });
});
