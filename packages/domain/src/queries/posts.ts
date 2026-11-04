import { prisma } from "@project/db";
import type { CreatePostInput } from "../schemas/post";

export function listPosts(userId: string) {
  return prisma.post.findMany({
    where: { authorId: userId },
    orderBy: { createdAt: "desc" },
  });
}

export function createPost(userId: string, input: CreatePostInput) {
  return prisma.post.create({
    data: {
      authorId: userId,
      title: input.title,
      content: input.content,
      spaceId: input.spaceId,
    },
  });
}