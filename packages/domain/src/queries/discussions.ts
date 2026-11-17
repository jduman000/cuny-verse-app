import { prisma } from "@project/db";
import type { CreateChannelPostInput, CreateReplyInput } from "../schemas/discussion";

// Only members can see or write to a channel. Every lookup below returns
// null for a missing channel and a channel the user hasn't joined alike, so
// callers answer 404 without confirming the channel exists.

const authorSelect = { select: { id: true, name: true } } as const;

const replySelect = {
  id: true,
  content: true,
  createdAt: true,
  author: authorSelect,
} as const;

const postSelect = {
  id: true,
  title: true,
  content: true,
  createdAt: true,
  author: authorSelect,
  replies: { select: replySelect, orderBy: { createdAt: "asc" } },
} as const;

function memberChannel(userId: string, spaceId: string) {
  return prisma.space.findFirst({
    where: { id: spaceId, members: { some: { studentId: userId } } },
    select: { id: true, name: true },
  });
}

export async function listChannelPosts(userId: string, spaceId: string) {
  const channel = await memberChannel(userId, spaceId);
  if (!channel) return null;

  const posts = await prisma.post.findMany({
    where: { spaceId: channel.id },
    orderBy: { createdAt: "desc" },
    select: postSelect,
  });
  return { channel, posts };
}

export async function createChannelPost(
  userId: string,
  spaceId: string,
  input: CreateChannelPostInput,
) {
  const channel = await memberChannel(userId, spaceId);
  if (!channel) return null;

  return prisma.post.create({
    data: {
      authorId: userId,
      spaceId: channel.id,
      title: input.title,
      content: input.content,
    },
    select: postSelect,
  });
}

export async function createReply(userId: string, postId: string, input: CreateReplyInput) {
  const post = await prisma.post.findFirst({
    where: { id: postId, space: { members: { some: { studentId: userId } } } },
    select: { id: true },
  });
  if (!post) return null;

  return prisma.reply.create({
    data: { authorId: userId, postId: post.id, content: input.content },
    select: { ...replySelect, postId: true },
  });
}
