import { z } from "zod";

export const CompleteProfile = z.object({
  name: z
    .string({ required_error: "Name is required", invalid_type_error: "Name is required" })
    .trim()
    .min(1, "Name is required")
    .max(80, "Name must be 80 characters or fewer"),
});

export type CompleteProfileInput = z.infer<typeof CompleteProfile>;
