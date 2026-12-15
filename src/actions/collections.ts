"use server";

import { revalidatePath } from "next/cache";

import { createCollection as insertCollection } from "@/lib/db/collections";
import { getUserId } from "@/lib/db/current-user";
import { createCollectionSchema } from "@/lib/collection-schemas";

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

  // The sidebar, dashboard and profile all list collections or count them.
  revalidatePath("/dashboard");
  revalidatePath("/items", "layout");
  revalidatePath("/profile");
  return { success: true };
}
