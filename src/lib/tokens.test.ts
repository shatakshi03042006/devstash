import { describe, expect, it } from "vitest";

import { createToken, hashToken } from "@/lib/tokens";

describe("createToken", () => {
  it("returns 64 hex characters", () => {
    expect(createToken()).toMatch(/^[0-9a-f]{64}$/);
  });

  it("returns a different token each time", () => {
    expect(createToken()).not.toBe(createToken());
  });
});

describe("hashToken", () => {
  it("is deterministic", () => {
    expect(hashToken("abc")).toBe(hashToken("abc"));
  });

  it("matches the known sha256 of 'abc'", () => {
    expect(hashToken("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });

  it("does not return the token itself", () => {
    const token = createToken();
    expect(hashToken(token)).not.toBe(token);
  });
});
