import { prisma } from "@project/db";
import type { CreateChannelPostInput, CreateReplyInput } from "../schemas/discussion";

// Discussion reads and writes require membership. Missing and non-member
// channels return the same null result so callers answer 404.

const authorSelect = { select: { name: true } } as const;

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
  isAnonymous: true,
  createdAt: true,
  author: authorSelect,
  replies: { select: replySelect, orderBy: { createdAt: "asc" } },
} as const;

function displayPost(post: {
  id: string;
  title: string;
  content: string | null;
  isAnonymous: boolean;
  createdAt: Date;
  author: { name: string };
  replies: Array<{
    id: string;
    content: string;
    createdAt: Date;
    author: { name: string };
  }>;
}) {
  const { isAnonymous, author, ...publicPost } = post;
  return {
    ...publicPost,
    author: { name: isAnonymous ? "Anonymous" : author.name },
  };
}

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
  return { channel, posts: posts.map(displayPost) };
}

export async function createChannelPost(
  userId: string,
  spaceId: string,
  input: CreateChannelPostInput,
) {
  const channel = await memberChannel(userId, spaceId);
  if (!channel) return null;

  const post = await prisma.post.create({
    data: {
      authorId: userId,
      spaceId: channel.id,
      title: input.title,
      content: input.content,
      isAnonymous: input.anonymous,
    },
    select: postSelect,
  });
  return displayPost(post);
}

export async function joinChannel(userId: string, spaceId: string) {
  // The lookup is tied to this student's membership state so an unknown
  // channel and an existing non-member channel have the same result.
  return prisma.$transaction(async (tx) => {
    const membership = await tx.spaceMember.findUnique({
      where: { studentId_spaceId: { studentId: userId, spaceId } },
      select: { spaceId: true },
    });
    if (membership) return membership;

    const channel = await tx.space.findFirst({
      where: { id: spaceId, members: { none: { studentId: userId } } },
      select: { id: true },
    });
    if (!channel) return null;

    await tx.spaceMember.upsert({
      where: { studentId_spaceId: { studentId: userId, spaceId: channel.id } },
      create: { studentId: userId, spaceId: channel.id },
      update: {},
    });
    return { spaceId: channel.id };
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
