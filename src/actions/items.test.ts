import { beforeEach, describe, expect, it, vi } from "vitest";

const { insertItem, removeItem, findItem, saveItem, revalidatePath } = vi.hoisted(() => ({
  insertItem: vi.fn(),
  removeItem: vi.fn(),
  findItem: vi.fn(),
  saveItem: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("@/lib/db/current-user", () => ({ getUserId: vi.fn().mockResolvedValue("user_1") }));
vi.mock("@/lib/db/subscriptions", () => ({ isProUser: vi.fn().mockResolvedValue(true) }));
vi.mock("@/lib/db/items", () => ({
  createItem: insertItem,
  deleteItem: removeItem,
  getItemById: findItem,
  updateItem: saveItem,
}));

import { createItem, deleteItem, getItem, updateItem } from "@/actions/items";

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

const snippet = { type: "snippet", title: "Hook", content: "code", language: "ts", tags: "a, b" };

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("createItem", () => {
  it("returns a validation error without touching the database", async () => {
    const result = await createItem({}, form({ ...snippet, title: "" }));

    expect(result).toEqual({ error: "Title is required" });
    expect(insertItem).not.toHaveBeenCalled();
  });

  it("creates the item and revalidates", async () => {
    insertItem.mockResolvedValue({ id: "item_1" });

    expect(await createItem({}, form(snippet))).toEqual({ success: true });
    expect(insertItem).toHaveBeenCalledWith({
      typeKey: "snippet",
      title: "Hook",
      content: "code",
      language: "ts",
      description: undefined,
      tags: ["a", "b"],
    });
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard");
  });

  it("reports an unknown item type", async () => {
    insertItem.mockResolvedValue(null);

    expect(await createItem({}, form(snippet))).toEqual({ error: "Unknown item type." });
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("hides database errors", async () => {
    insertItem.mockRejectedValue(new Error("db down"));

    expect(await createItem({}, form(snippet))).toEqual({
      error: "Something went wrong. Please try again.",
    });
  });
});

describe("deleteItem", () => {
  it("deletes the item and revalidates", async () => {
    removeItem.mockResolvedValue(true);

    expect(await deleteItem("item_1")).toEqual({ success: true });
    expect(removeItem).toHaveBeenCalledWith("item_1");
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard");
  });

  it("reports an item that is missing or owned by someone else", async () => {
    removeItem.mockResolvedValue(false);

    expect(await deleteItem("item_2")).toEqual({ error: "Item not found." });
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("rejects an empty id without touching the database", async () => {
    expect(await deleteItem("")).toEqual({ error: "Item not found." });
    expect(removeItem).not.toHaveBeenCalled();
  });

  it("hides database errors", async () => {
    removeItem.mockRejectedValue(new Error("db down"));

    expect(await deleteItem("item_1")).toEqual({ error: "Something went wrong. Please try again." });
  });
});

describe("getItem", () => {
  it("returns the item", async () => {
    findItem.mockResolvedValue({ id: "item_1" });

    expect(await getItem("item_1")).toEqual({ item: { id: "item_1" }, isPro: true });
  });

  it("reports a missing or foreign item", async () => {
    findItem.mockResolvedValue(null);

    expect(await getItem("item_1")).toEqual({ error: "Item not found." });
  });
});

describe("updateItem", () => {
  it("rejects an item that isn't found", async () => {
    findItem.mockResolvedValue(null);

    expect(await updateItem("item_1", {}, form(snippet))).toEqual({ error: "Item not found." });
    expect(saveItem).not.toHaveBeenCalled();
  });

  it("returns a validation error without saving", async () => {
    findItem.mockResolvedValue({ typeKey: "snippet" });

    expect(await updateItem("item_1", {}, form({ ...snippet, title: "" }))).toEqual({
      error: "Title is required",
    });
    expect(saveItem).not.toHaveBeenCalled();
  });

  it("uses the stored type, not the one in the form", async () => {
    findItem.mockResolvedValue({ typeKey: "note" });
    saveItem.mockResolvedValue(true);

    // Posting type=snippet with a language must not turn the note into a snippet.
    expect(await updateItem("item_1", {}, form(snippet))).toEqual({ success: true });
    expect(saveItem).toHaveBeenCalledWith("item_1", {
      title: "Hook",
      content: "code",
      description: undefined,
      tags: ["a", "b"],
    });
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard");
  });

  it("can't edit file and image items yet", async () => {
    findItem.mockResolvedValue({ typeKey: "file" });

    expect(await updateItem("item_1", {}, form(snippet))).toEqual({
      error: "This type of item can't be edited yet.",
    });
  });

  it("hides database errors", async () => {
    findItem.mockResolvedValue({ typeKey: "snippet" });
    saveItem.mockRejectedValue(new Error("db down"));

    expect(await updateItem("item_1", {}, form(snippet))).toEqual({
      error: "Something went wrong. Please try again.",
    });
  });
});
