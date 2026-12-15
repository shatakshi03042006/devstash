import { z } from "zod";

export const createCollectionSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name is too long"),
  // An empty field arrives as "" and is stored as null.
  description: z
    .string()
    .trim()
    .max(500, "Description is too long")
    .transform((value) => value || undefined)
    .optional(),
});

export type CreateCollectionInput = z.infer<typeof createCollectionSchema>;

export const updateCollectionSchema = createCollectionSchema.extend({
  id: z.string("Collection not found.").min(1, "Collection not found."),
});

export type UpdateCollectionInput = z.infer<typeof updateCollectionSchema>;
