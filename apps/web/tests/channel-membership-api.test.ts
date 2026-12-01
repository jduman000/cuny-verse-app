import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => {
  process.env.PGLITE_DATA_DIR = "memory://";
  delete process.env.DATABASE_URL;
  return { requestHeaders: new Headers(), codes: [] as string[] };
});

vi.mock("next/headers", () => ({ headers: async () => state.requestHeaders }));
vi.mock("@project/services", () => ({
  sendSignInCode: async (_email: string, code: string) => {
    state.codes.push(code);
  },
}));

type Route = typeof import("../app/api/channels/[channelId]/membership/route");
type PostsRoute = typeof import("../app/api/channels/[channelId]/posts/route");
type PrismaClient = import("@project/db").PrismaClient;
type Auth = import("@project/auth").Auth;

let route: Route;
let postsRoute: PostsRoute;
let prisma: PrismaClient;
let auth: Auth;

beforeAll(async () => {
  prisma = (await import("@project/db")).prisma;
  auth = (await import("@project/auth")).getAuth();
  route = await import("../app/api/channels/[channelId]/membership/route");
  postsRoute = await import("../app/api/channels/[channelId]/posts/route");
  await prisma.college.create({ data: { id: "college", name: "Queens College" } });
  await prisma.space.create({ data: { id: "channel", name: "CS 111", collegeId: "college" } });
}, 30000);

beforeEach(async () => {
  state.requestHeaders = new Headers();
  state.codes.length = 0;
  await prisma.spaceMember.deleteMany();
  await prisma.session.deleteMany();
  await prisma.verification.deleteMany();
  await prisma.student.deleteMany();
});

async function signedInHeaders(email: string): Promise<Headers> {
  await auth.api.sendVerificationOTP({ body: { email, type: "sign-in" } });
  const otp = state.codes.at(-1)!;
  const { headers } = await auth.api.signInEmailOTP({ body: { email, otp }, returnHeaders: true });
  return new Headers({ cookie: headers.get("set-cookie")!.split(";")[0]! });
}

function postMembership(channelId: string) {
  return route.POST(new Request(`http://localhost:3000/api/channels/${channelId}/membership`, {
    method: "POST",
  }), { params: Promise.resolve({ channelId }) });
}

function postChannelPost(channelId: string, body: unknown) {
  return postsRoute.POST(new Request(`http://localhost:3000/api/channels/${channelId}/posts`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  }), { params: Promise.resolve({ channelId }) });
}

describe("POST /api/channels/:channelId/membership", () => {
  it("requires a signed-in student", async () => {
    const response = await postMembership("channel");
    expect(response.status).toBe(401);
    expect(await prisma.spaceMember.count()).toBe(0);
  });

  it("creates an idempotent membership for the current student", async () => {
    state.requestHeaders = await signedInHeaders("student@login.cuny.edu");

    expect((await postMembership("channel")).status).toBe(200);
    expect((await postMembership("channel")).status).toBe(200);

    const student = await prisma.student.findUniqueOrThrow({
      where: { email: "student@login.cuny.edu" },
    });
    expect(await prisma.spaceMember.count({
      where: { studentId: student.id, spaceId: "channel" },
    })).toBe(1);
  });

  it("returns 404 for an unknown channel", async () => {
    state.requestHeaders = await signedInHeaders("student@login.cuny.edu");
    const response = await postMembership("missing");
    expect(response.status).toBe(404);
    expect(await prisma.spaceMember.count()).toBe(0);
  });
});

describe("POST /api/channels/:channelId/posts", () => {
  it("supports named and anonymous attribution without exposing the author's id", async () => {
    state.requestHeaders = await signedInHeaders("student@login.cuny.edu");
    const student = await prisma.student.findUniqueOrThrow({
      where: { email: "student@login.cuny.edu" },
    });
    await prisma.spaceMember.create({ data: { studentId: student.id, spaceId: "channel" } });

    const anonymousResponse = await postChannelPost("channel", {
      title: "Anonymous question",
      anonymous: true,
    });
    expect(anonymousResponse.status).toBe(201);
    const anonymousBody = await anonymousResponse.json();
    expect(anonymousBody.post.author).toEqual({ name: "Anonymous" });
    expect(anonymousBody.post).not.toHaveProperty("authorId");
    expect((await prisma.post.findUniqueOrThrow({
      where: { id: anonymousBody.post.id },
    })).authorId).toBe(student.id);

    const namedResponse = await postChannelPost("channel", { title: "Named question" });
    expect(namedResponse.status).toBe(201);
    expect((await namedResponse.json()).post.author).toEqual({ name: student.name });
  });
});
