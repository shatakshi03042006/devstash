import { describe, expect, it } from "vitest";

import { getPageNumbers, getTotalPages, parsePage } from "@/lib/pagination";

describe("parsePage", () => {
  it("defaults to the first page for missing or invalid values", () => {
    for (const value of [undefined, "", "abc", "0", "-2", "1.5"]) expect(parsePage(value)).toBe(1);
  });

  it("parses a valid page, using the first of repeated params", () => {
    expect(parsePage("3")).toBe(3);
    expect(parsePage(["4", "9"])).toBe(4);
  });
});

describe("getTotalPages", () => {
  it("rounds up and never goes below one", () => {
    expect(getTotalPages(0, 21)).toBe(1);
    expect(getTotalPages(21, 21)).toBe(1);
    expect(getTotalPages(22, 21)).toBe(2);
  });
});

describe("getPageNumbers", () => {
  it("lists every page when there are few", () => {
    expect(getPageNumbers(1, 3)).toEqual([1, 2, 3]);
  });

  it("marks gaps with null", () => {
    expect(getPageNumbers(5, 10)).toEqual([1, null, 4, 5, 6, null, 10]);
    expect(getPageNumbers(1, 10)).toEqual([1, 2, null, 10]);
  });
});
