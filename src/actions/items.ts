"use server";

import { revalidatePath } from "next/cache";

import { getUserId } from "@/lib/db/current-user";
import { createItem as insertItem, deleteItem as removeItem } from "@/lib/db/items";
import { createItemSchema } from "@/lib/item-schemas";

export interface CreateItemState {
  error?: string;
  success?: boolean;
}

export async function createItem(
  _state: CreateItemState,
  formData: FormData,
): Promise<CreateItemState> {
  // Redirects to sign-in when signed out, so it stays outside the try block below.
  await getUserId();

  const parsed = createItemSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { type, ...fields } = parsed.data;

  try {
    const item = await insertItem({ typeKey: type, ...fields });
    if (!item) return { error: "Unknown item type." };
  } catch (error) {
    console.error("Creating the item failed", error);
    return { error: "Something went wrong. Please try again." };
  }

  revalidatePath("/dashboard");
  revalidatePath("/items", "layout");
  return { success: true };
}

export interface DeleteItemResult {
  error?: string;
  success?: boolean;
}

export async function deleteItem(id: string): Promise<DeleteItemResult> {
  // Redirects to sign-in when signed out, so it stays outside the try block below.
  await getUserId();

  if (typeof id !== "string" || !id) return { error: "Item not found." };

  try {
    // Scoped by the session user, so another user's item is "not found" too.
    if (!(await removeItem(id))) return { error: "Item not found." };
  } catch (error) {
    console.error("Deleting the item failed", error);
    return { error: "Something went wrong. Please try again." };
  }

  revalidatePath("/dashboard");
  revalidatePath("/items", "layout");
  return { success: true };
}
