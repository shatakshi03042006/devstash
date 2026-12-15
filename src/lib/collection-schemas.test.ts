import { describe, expect, it } from "vitest";

import { createCollectionSchema } from "@/lib/collection-schemas";

describe("createCollectionSchema", () => {
  it("trims the name and turns an empty description into undefined", () => {
    const result = createCollectionSchema.safeParse({ name: "  React  ", description: "  " });

    expect(result.success && result.data).toEqual({ name: "React", description: undefined });
  });

  it("keeps a description", () => {
    const result = createCollectionSchema.safeParse({ name: "React", description: " Hooks " });

    expect(result.success && result.data.description).toBe("Hooks");
  });

  it("requires a name", () => {
    expect(createCollectionSchema.safeParse({ name: "  " }).error?.issues[0].message).toBe(
      "Name is required",
    );
  });

  it("limits the lengths", () => {
    expect(createCollectionSchema.safeParse({ name: "a".repeat(101) }).success).toBe(false);
    expect(
      createCollectionSchema.safeParse({ name: "a", description: "a".repeat(501) }).success,
    ).toBe(false);
  });
});
