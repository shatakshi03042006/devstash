import { beforeEach, describe, expect, it, vi } from "vitest";

const { insertCollection, revalidatePath } = vi.hoisted(() => ({
  insertCollection: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("@/lib/db/current-user", () => ({ getUserId: vi.fn().mockResolvedValue("user_1") }));
vi.mock("@/lib/db/collections", () => ({ createCollection: insertCollection }));

import { createCollection } from "@/actions/collections";

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("createCollection", () => {
  it("returns a validation error without touching the database", async () => {
    const result = await createCollection({}, form({ name: " " }));

    expect(result).toEqual({ error: "Name is required" });
    expect(insertCollection).not.toHaveBeenCalled();
  });

  it("creates the collection and revalidates every page that lists collections", async () => {
    insertCollection.mockResolvedValue({ id: "c_1" });

    expect(await createCollection({}, form({ name: "React", description: "Hooks" }))).toEqual({
      success: true,
    });
    expect(insertCollection).toHaveBeenCalledWith({ name: "React", description: "Hooks" });
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard");
    expect(revalidatePath).toHaveBeenCalledWith("/items", "layout");
    expect(revalidatePath).toHaveBeenCalledWith("/profile");
  });

  it("reports a duplicate name", async () => {
    insertCollection.mockResolvedValue(null);

    expect(await createCollection({}, form({ name: "React" }))).toEqual({
      error: "You already have a collection with this name.",
    });
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("hides database errors", async () => {
    insertCollection.mockRejectedValue(new Error("db down"));

    expect(await createCollection({}, form({ name: "React" }))).toEqual({
      error: "Something went wrong. Please try again.",
    });
  });
});
