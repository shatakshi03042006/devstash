"use server";

import { revalidatePath } from "next/cache";

import {
  createCollection as insertCollection,
  deleteCollection as removeCollection,
  updateCollection as saveCollection,
} from "@/lib/db/collections";
import { getUserId } from "@/lib/db/current-user";
import { createCollectionSchema, updateCollectionSchema } from "@/lib/collection-schemas";

// The sidebar, dashboard, collection pages and profile all list collections or count them.
function refreshCollections() {
  revalidatePath("/dashboard");
  revalidatePath("/items", "layout");
  revalidatePath("/collections", "layout");
  revalidatePath("/profile");
}

export interface CreateCollectionState {
  error?: string;
  success?: boolean;
}

export async function createCollection(
  _state: CreateCollectionState,
  formData: FormData,
): Promise<CreateCollectionState> {
  // Redirects to sign-in when signed out, so it stays outside the try block below.
  await getUserId();

  const parsed = createCollectionSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  try {
    const collection = await insertCollection(parsed.data);
    if (!collection) return { error: "You already have a collection with this name." };
  } catch (error) {
    console.error("Creating the collection failed", error);
    return { error: "Something went wrong. Please try again." };
  }

  refreshCollections();
  return { success: true };
}

export async function updateCollection(
  _state: CreateCollectionState,
  formData: FormData,
): Promise<CreateCollectionState> {
  // Redirects to sign-in when signed out, so it stays outside the try block below.
  await getUserId();

  const parsed = updateCollectionSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { id, ...data } = parsed.data;

  try {
    const result = await saveCollection(id, data);
    if (result === "not-found") return { error: "Collection not found." };
    if (result === "duplicate") return { error: "You already have a collection with this name." };
  } catch (error) {
    console.error("Updating the collection failed", error);
    return { error: "Something went wrong. Please try again." };
  }

  refreshCollections();
  return { success: true };
}

export interface DeleteCollectionResult {
  error?: string;
  success?: boolean;
}

export async function deleteCollection(id: string): Promise<DeleteCollectionResult> {
  // Redirects to sign-in when signed out, so it stays outside the try block below.
  await getUserId();

  if (typeof id !== "string" || !id) return { error: "Collection not found." };

  try {
    // Scoped by the session user, so another user's collection is "not found" too.
    if (!(await removeCollection(id))) return { error: "Collection not found." };
  } catch (error) {
    console.error("Deleting the collection failed", error);
    return { error: "Something went wrong. Please try again." };
  }

  refreshCollections();
  return { success: true };
}
