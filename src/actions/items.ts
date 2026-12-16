"use server";

import { revalidatePath } from "next/cache";

import { getUserId } from "@/lib/db/current-user";
import {
  createItem as insertItem,
  deleteItem as removeItem,
  getItemById,
  updateItem as saveItem,
  type ItemDetail,
} from "@/lib/db/items";
import { isProUser } from "@/lib/db/subscriptions";
import { CREATABLE_TYPE_KEYS, createItemSchema } from "@/lib/item-schemas";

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

export interface GetItemResult {
  item?: ItemDetail;
  // Whether the user can use the AI features, so the drawer can show or lock them.
  isPro?: boolean;
  error?: string;
}

// Loads one item for the drawer. Scoped by the session user.
export async function getItem(id: string): Promise<GetItemResult> {
  const userId = await getUserId();

  if (typeof id !== "string" || !id) return { error: "Item not found." };

  try {
    const [item, isPro] = await Promise.all([getItemById(id), isProUser(userId)]);
    return item ? { item, isPro } : { error: "Item not found." };
  } catch (error) {
    console.error("Loading the item failed", error);
    return { error: "Something went wrong. Please try again." };
  }
}

export async function updateItem(
  id: string,
  _state: CreateItemState,
  formData: FormData,
): Promise<CreateItemState> {
  await getUserId();

  if (typeof id !== "string" || !id) return { error: "Item not found." };

  try {
    const existing = await getItemById(id);
    if (!existing) return { error: "Item not found." };
    if (!(CREATABLE_TYPE_KEYS as readonly string[]).includes(existing.typeKey)) {
      return { error: "This type of item can't be edited yet." };
    }

    // The type comes from the stored item, never from the form.
    const parsed = createItemSchema.safeParse({ ...Object.fromEntries(formData), type: existing.typeKey });
    if (!parsed.success) return { error: parsed.error.issues[0].message };

    const { type, ...fields } = parsed.data;
    void type;
    if (!(await saveItem(id, fields))) return { error: "Item not found." };
  } catch (error) {
    console.error("Updating the item failed", error);
    return { error: "Something went wrong. Please try again." };
  }

  revalidatePath("/dashboard");
  revalidatePath("/items", "layout");
  revalidatePath("/collections", "layout");
  return { success: true };
}
