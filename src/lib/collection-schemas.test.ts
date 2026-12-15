import { describe, expect, it } from "vitest";

import { createCollectionSchema, updateCollectionSchema } from "@/lib/collection-schemas";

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

describe("updateCollectionSchema", () => {
  it("requires an id and reuses the collection rules", () => {
    expect(updateCollectionSchema.safeParse({ id: "c1", name: " A " }).data).toEqual({
      id: "c1",
      name: "A",
      description: undefined,
    });
    expect(updateCollectionSchema.safeParse({ id: "", name: "A" }).success).toBe(false);
    expect(updateCollectionSchema.safeParse({ id: "c1", name: "" }).success).toBe(false);
  });
});
