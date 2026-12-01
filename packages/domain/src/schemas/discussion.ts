import { z } from "zod";

// The channel comes from the URL, so a channel post body has no spaceId.
export const CreateChannelPost = z.object({
  title: z.string({ required_error: "Title is required" }).trim().min(1, "Title is required").max(200),
  content: z.string().trim().max(10000).nullable().optional().default(null),
  anonymous: z.boolean().optional().default(false),
});

export const CreateReply = z.object({
  content: z.string({ required_error: "Reply is required" }).trim().min(1, "Reply is required").max(5000),
});

export type CreateChannelPostInput = z.infer<typeof CreateChannelPost>;
export type CreateReplyInput = z.infer<typeof CreateReply>;
