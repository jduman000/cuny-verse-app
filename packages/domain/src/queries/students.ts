import { prisma } from "@project/db";
import type { CompleteProfileInput } from "../schemas/profile";

// Scoped to the signed-in student's own row; the id comes from the session.
export function completeProfile(userId: string, input: CompleteProfileInput) {
  return prisma.student.update({
    where: { id: userId },
    data: { name: input.name },
    select: { id: true, name: true },
  });
}
