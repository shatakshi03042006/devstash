import { describe, expect, it } from "vitest";

import {
  getDefaultLanguage,
  getLanguageOptions,
  LANGUAGE_OPTIONS,
  toMonacoLanguage,
} from "@/lib/code-language";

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

describe("getLanguageOptions", () => {
  it("returns the listed languages when the current one is listed or empty", () => {
    expect(getLanguageOptions("")).toBe(LANGUAGE_OPTIONS);
    expect(getLanguageOptions("python")).toBe(LANGUAGE_OPTIONS);
    expect(getLanguageOptions("ts")).toBe(LANGUAGE_OPTIONS);
  });

  it("adds an unlisted current language so it isn't lost", () => {
    const options = getLanguageOptions("elixir");
    expect(options).toHaveLength(LANGUAGE_OPTIONS.length + 1);
    expect(options.at(-1)).toEqual({ value: "elixir", label: "elixir" });
  });
});

describe("getDefaultLanguage", () => {
  it("uses shell for commands and plain text otherwise", () => {
    expect(getDefaultLanguage("command")).toBe("shell");
    expect(getDefaultLanguage("snippet")).toBe("plaintext");
  });
});
