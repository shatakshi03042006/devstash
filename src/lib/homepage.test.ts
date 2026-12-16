import { describe, expect, it } from "vitest";

import { capSpeed, clamp, getProPrice, PLANS } from "@/lib/homepage";

describe("getProPrice", () => {
  it("returns the monthly price", () => {
    expect(getProPrice("monthly")).toEqual({ amount: "$8", per: "/month", note: "Billed monthly" });
  });

  it("returns the yearly price with the monthly equivalent", () => {
    expect(getProPrice("yearly")).toEqual({
      amount: "$72",
      per: "/year",
      note: "Billed yearly, that's $6/month",
    });
  });
});

describe("PLANS", () => {
  it("links every plan to an existing route", () => {
    expect(PLANS.map((plan) => plan.href)).toEqual(["/register", "/register"]);
  });

  it("highlights only the Pro plan", () => {
    expect(PLANS.filter((plan) => plan.highlighted).map((plan) => plan.name)).toEqual(["Pro"]);
  });
});

describe("clamp", () => {
  it("keeps values inside the range", () => {
    expect(clamp(-5, 0, 10)).toBe(0);
    expect(clamp(15, 0, 10)).toBe(10);
    expect(clamp(4, 0, 10)).toBe(4);
  });
});

describe("capSpeed", () => {
  it("leaves slow vectors alone", () => {
    expect(capSpeed(1, 1, 2)).toEqual([1, 1]);
  });

  it("scales fast vectors down to the max keeping direction", () => {
    const [vx, vy] = capSpeed(3, 4, 1);
    expect(vx).toBeCloseTo(0.6);
    expect(vy).toBeCloseTo(0.8);
  });
});
