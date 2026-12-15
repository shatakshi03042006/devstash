import { describe, expect, it } from "vitest";

import { compareTypeKeys, getTypeKeyFromSlug, getTypeStyleByKey } from "@/lib/item-types";

describe("getTypeKeyFromSlug", () => {
  it("maps a plural slug to its type key", () => {
    expect(getTypeKeyFromSlug("snippets")).toBe("snippet");
    expect(getTypeKeyFromSlug("links")).toBe("link");
  });

  it("returns undefined for unknown or singular slugs", () => {
    expect(getTypeKeyFromSlug("widgets")).toBeUndefined();
    expect(getTypeKeyFromSlug("snippet")).toBeUndefined();
  });
});

describe("getTypeStyleByKey", () => {
  it("falls back to the file style for unknown keys", () => {
    expect(getTypeStyleByKey("nope")).toBe(getTypeStyleByKey("file"));
  });
});

describe("compareTypeKeys", () => {
  it("orders keys as declared and puts unknown keys last", () => {
    expect(["link", "zzz", "snippet", "note"].sort(compareTypeKeys)).toEqual([
      "snippet",
      "note",
      "link",
      "zzz",
    ]);
  });
});
