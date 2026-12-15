import { beforeEach, describe, expect, it, vi } from "vitest";

const { insertCollection, saveCollection, removeCollection, revalidatePath } = vi.hoisted(() => ({
  insertCollection: vi.fn(),
  saveCollection: vi.fn(),
  removeCollection: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("@/lib/db/current-user", () => ({ getUserId: vi.fn().mockResolvedValue("user_1") }));
vi.mock("@/lib/db/collections", () => ({
  createCollection: insertCollection,
  updateCollection: saveCollection,
  deleteCollection: removeCollection,
}));

import { createCollection, deleteCollection, updateCollection } from "@/actions/collections";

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
    expect(revalidatePath).toHaveBeenCalledWith("/collections", "layout");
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

describe("updateCollection", () => {
  it("returns a validation error without touching the database", async () => {
    expect(await updateCollection({}, form({ id: "c_1", name: " " }))).toEqual({
      error: "Name is required",
    });
    expect(saveCollection).not.toHaveBeenCalled();
  });

  it("rejects a missing id", async () => {
    expect(await updateCollection({}, form({ name: "React" }))).toEqual({
      error: "Collection not found.",
    });
    expect(saveCollection).not.toHaveBeenCalled();
  });

  it("saves the changes and revalidates", async () => {
    saveCollection.mockResolvedValue("updated");

    expect(
      await updateCollection({}, form({ id: "c_1", name: "React", description: "Hooks" })),
    ).toEqual({ success: true });
    expect(saveCollection).toHaveBeenCalledWith("c_1", { name: "React", description: "Hooks" });
    expect(revalidatePath).toHaveBeenCalledWith("/collections", "layout");
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard");
  });

  it("reports a collection that is missing or owned by someone else", async () => {
    saveCollection.mockResolvedValue("not-found");

    expect(await updateCollection({}, form({ id: "c_9", name: "React" }))).toEqual({
      error: "Collection not found.",
    });
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("reports a duplicate name", async () => {
    saveCollection.mockResolvedValue("duplicate");

    expect(await updateCollection({}, form({ id: "c_1", name: "React" }))).toEqual({
      error: "You already have a collection with this name.",
    });
  });

  it("hides database errors", async () => {
    saveCollection.mockRejectedValue(new Error("db down"));

    expect(await updateCollection({}, form({ id: "c_1", name: "React" }))).toEqual({
      error: "Something went wrong. Please try again.",
    });
  });
});

describe("deleteCollection", () => {
  it("deletes the collection and revalidates", async () => {
    removeCollection.mockResolvedValue(true);

    expect(await deleteCollection("c_1")).toEqual({ success: true });
    expect(removeCollection).toHaveBeenCalledWith("c_1");
    expect(revalidatePath).toHaveBeenCalledWith("/collections", "layout");
  });

  it("reports a collection that is missing or owned by someone else", async () => {
    removeCollection.mockResolvedValue(false);

    expect(await deleteCollection("c_2")).toEqual({ error: "Collection not found." });
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("rejects an empty id without touching the database", async () => {
    expect(await deleteCollection("")).toEqual({ error: "Collection not found." });
    expect(removeCollection).not.toHaveBeenCalled();
  });

  it("hides database errors", async () => {
    removeCollection.mockRejectedValue(new Error("db down"));

    expect(await deleteCollection("c_1")).toEqual({
      error: "Something went wrong. Please try again.",
    });
  });
});
