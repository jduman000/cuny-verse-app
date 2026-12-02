import { beforeAll, describe, expect, it } from "vitest";

// Channel discussions against in-memory PGlite: membership gates every read
// and write, posts list newest first, replies list oldest first.

type Prisma = import("@project/db").PrismaClient;
type Domain = typeof import("@project/domain");
let prisma: Prisma;
let domain: Domain;

beforeAll(async () => {
  process.env.PGLITE_DATA_DIR = "memory://";
  delete process.env.DATABASE_URL;
  prisma = (await import("@project/db")).prisma;
  domain = await import("@project/domain");

  await prisma.student.createMany({
    data: [
      { id: "member", email: "member@test.example", name: "Member" },
      { id: "outsider", email: "outsider@test.example", name: "Outsider" },
    ],
  });
  await prisma.college.create({ data: { id: "college", name: "Test College" } });
  await prisma.space.createMany({
    data: [
      { id: "channel", name: "CS 101", collegeId: "college" },
      { id: "other-channel", name: "CS 102", collegeId: "college" },
    ],
  });
  await prisma.spaceMember.create({ data: { studentId: "member", spaceId: "channel" } });
}, 30000);

describe("channel discussions", () => {
  it("lets a member post and reply, newest posts first and replies oldest first", async () => {
    const first = await domain.createChannelPost("member", "channel", {
      title: "First",
      content: null,
      anonymous: false,
    });
    expect(first).not.toBeNull();
    if (!first) throw new Error("Member could not create a post");
    const second = await domain.createChannelPost("member", "channel", {
      title: "Second",
      content: "Body",
      anonymous: true,
    });
    expect(first.author.name).toBe("Member");
    expect(second).not.toBeNull();
    if (!second) throw new Error("Member could not create a post");
    expect(second.author.name).toBe("Anonymous");
    expect("id" in second.author).toBe(false);
    expect("authorId" in second).toBe(false);
    expect((await prisma.post.findUniqueOrThrow({ where: { id: second.id } })).authorId).toBe("member");

    await domain.createReply("member", first.id, { content: "Reply one" });
    await domain.createReply("member", first.id, { content: "Reply two" });

    const result = await domain.listChannelPosts("member", "channel");
    expect(result?.posts.map((post) => post.title)).toEqual(["Second", "First"]);
    expect(result?.posts[0]?.author.name).toBe("Anonymous");
    expect("id" in result!.posts[0]!.author).toBe(false);
    const firstPost = result!.posts.find((post) => post.id === first.id)!;
    expect(firstPost.replies.map((reply) => reply.content)).toEqual(["Reply one", "Reply two"]);
  });

  it("lets a signed-in student join a channel once, but not join an unknown channel", async () => {
    expect(await domain.joinChannel("outsider", "no-such-channel")).toBeNull();
    expect(await domain.joinChannel("outsider", "other-channel")).toEqual({ spaceId: "other-channel" });
    expect(await domain.joinChannel("outsider", "other-channel")).toEqual({ spaceId: "other-channel" });
    expect(
      await prisma.spaceMember.count({
        where: { studentId: "outsider", spaceId: "other-channel" },
      }),
    ).toBe(1);

    const post = await domain.createChannelPost("outsider", "other-channel", {
      title: "I joined",
      content: null,
      anonymous: false,
    });
    expect(post?.author.name).toBe("Outsider");
  });

  it("hides a channel from non-members and unknown ids", async () => {
    expect(await domain.listChannelPosts("outsider", "channel")).toBeNull();
    expect(await domain.listChannelPosts("member", "other-channel")).toBeNull();
    expect(await domain.listChannelPosts("member", "no-such-channel")).toBeNull();
  });

  it("refuses posts and replies from non-members without writing", async () => {
    const before = await prisma.post.count();
    expect(await domain.createChannelPost("outsider", "channel", {
      title: "Nope",
      content: null,
      anonymous: false,
    })).toBeNull();
    expect(await prisma.post.count()).toBe(before);

    const post = await prisma.post.findFirstOrThrow({ where: { spaceId: "channel" } });
    const repliesBefore = await prisma.reply.count();
    expect(await domain.createReply("outsider", post.id, { content: "Nope" })).toBeNull();
    expect(await domain.createReply("member", "no-such-post", { content: "Nope" })).toBeNull();
    expect(await prisma.reply.count()).toBe(repliesBefore);
  });
});
