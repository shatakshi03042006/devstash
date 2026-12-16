import { describe, expect, it } from "vitest";

import { hasProAccess } from "@/lib/usage-limits";

const now = new Date("2026-06-01T00:00:00Z");
const future = new Date("2026-07-01T00:00:00Z");
const past = new Date("2026-05-01T00:00:00Z");

describe("hasProAccess", () => {
  it("is false without a subscription", () => {
    expect(hasProAccess(null, now)).toBe(false);
  });

  it("is true for active and trialing subscriptions in period", () => {
    expect(hasProAccess({ status: "ACTIVE", currentPeriodEnd: future }, now)).toBe(true);
    expect(hasProAccess({ status: "TRIALING", currentPeriodEnd: null }, now)).toBe(true);
  });

  it("is false once the period has ended", () => {
    expect(hasProAccess({ status: "ACTIVE", currentPeriodEnd: past }, now)).toBe(false);
  });

  it("is false for other statuses", () => {
    expect(hasProAccess({ status: "CANCELED", currentPeriodEnd: future }, now)).toBe(false);
    expect(hasProAccess({ status: "PAST_DUE", currentPeriodEnd: future }, now)).toBe(false);
  });
});
