import { z } from "zod";

export const CreatePost = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  content: z.string().trim().max(10000).nullable().optional().default(null),
  spaceId: z.string().trim().min(1, "Space is required"),
});

export type CreatePostInput = z.infer<typeof CreatePost>;