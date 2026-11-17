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
    const first = await domain.createChannelPost("member", "channel", { title: "First", content: null });
    const second = await domain.createChannelPost("member", "channel", { title: "Second", content: "Body" });
    expect(first?.author.name).toBe("Member");
    expect(second).not.toBeNull();

    await domain.createReply("member", first!.id, { content: "Reply one" });
    await domain.createReply("member", first!.id, { content: "Reply two" });

    const result = await domain.listChannelPosts("member", "channel");
    expect(result?.posts.map((post) => post.title)).toEqual(["Second", "First"]);
    const firstPost = result!.posts.find((post) => post.id === first!.id)!;
    expect(firstPost.replies.map((reply) => reply.content)).toEqual(["Reply one", "Reply two"]);
  });

  it("hides a channel from non-members and unknown ids", async () => {
    expect(await domain.listChannelPosts("outsider", "channel")).toBeNull();
    expect(await domain.listChannelPosts("member", "other-channel")).toBeNull();
    expect(await domain.listChannelPosts("member", "no-such-channel")).toBeNull();
  });

  it("refuses posts and replies from non-members without writing", async () => {
    const before = await prisma.post.count();
    expect(await domain.createChannelPost("outsider", "channel", { title: "Nope", content: null })).toBeNull();
    expect(await prisma.post.count()).toBe(before);

    const post = await prisma.post.findFirstOrThrow({ where: { spaceId: "channel" } });
    const repliesBefore = await prisma.reply.count();
    expect(await domain.createReply("outsider", post.id, { content: "Nope" })).toBeNull();
    expect(await domain.createReply("member", "no-such-post", { content: "Nope" })).toBeNull();
    expect(await prisma.reply.count()).toBe(repliesBefore);
  });
});
