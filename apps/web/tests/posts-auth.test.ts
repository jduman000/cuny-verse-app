// /api/posts derives identity from the Better Auth session only.
import { describe, it, expect, beforeAll, beforeEach, vi } from "vitest";

const state = vi.hoisted(() => {
  process.env.PGLITE_DATA_DIR = "memory://";
  delete process.env.DATABASE_URL;
  return { requestHeaders: new Headers(), codes: [] as string[] };
});

// Route handlers read the request through next/headers.
vi.mock("next/headers", () => ({ headers: async () => state.requestHeaders }));
// Capture sign-in codes instead of logging them.
vi.mock("@project/services", () => ({
  sendSignInCode: async (_email: string, code: string) => {
    state.codes.push(code);
  },
}));

type Route = typeof import("../app/api/posts/route");
type PrismaClient = import("@project/db").PrismaClient;
type Auth = import("@project/auth").Auth;

let route: Route;
let prisma: PrismaClient;
let auth: Auth;

beforeAll(async () => {
  prisma = (await import("@project/db")).prisma;
  auth = (await import("@project/auth")).getAuth();
  route = await import("../app/api/posts/route");

  await prisma.college.create({ data: { id: "queens-college", name: "Queens College" } });
  await prisma.space.create({ data: { id: "space-1", name: "General", collegeId: "queens-college" } });
}, 30000);

beforeEach(async () => {
  state.requestHeaders = new Headers();
  state.codes.length = 0;
  await prisma.post.deleteMany();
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

function postRequest(body: unknown) {
  return new Request("http://localhost:3000/api/posts", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("GET /api/posts", () => {
  it("returns 401 without a session", async () => {
    const res = await route.GET();
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: { code: "UNAUTHENTICATED", message: "Sign in required" } });
  });

  it("ignores an x-user-id header naming a real student", async () => {
    const victim = await prisma.student.create({ data: { email: "v@login.cuny.edu", name: "V" } });
    state.requestHeaders = new Headers({ "x-user-id": victim.id });
    expect((await route.GET()).status).toBe(401);
  });

  it("returns only the signed-in student's posts", async () => {
    const other = await prisma.student.create({ data: { email: "o@login.cuny.edu", name: "O" } });
    await prisma.post.create({ data: { title: "Not mine", authorId: other.id, spaceId: "space-1" } });

    state.requestHeaders = await signedInHeaders("jane@login.cuny.edu");
    const me = await prisma.student.findUniqueOrThrow({ where: { email: "jane@login.cuny.edu" } });
    await prisma.post.create({ data: { title: "Mine", authorId: me.id, spaceId: "space-1" } });

    const res = await route.GET();
    expect(res.status).toBe(200);
    const { posts } = await res.json();
    expect(posts.map((p: { title: string }) => p.title)).toEqual(["Mine"]);
  });
});

describe("POST /api/posts", () => {
  it("returns 401 without a session and writes nothing", async () => {
    const res = await route.POST(postRequest({ title: "Hi", spaceId: "space-1" }));
    expect(res.status).toBe(401);
    expect(await prisma.post.count()).toBe(0);
  });

  it("creates the post as the signed-in student", async () => {
    state.requestHeaders = await signedInHeaders("jane@login.cuny.edu");
    const res = await route.POST(postRequest({ title: "Hi", spaceId: "space-1" }));
    expect(res.status).toBe(201);
    const me = await prisma.student.findUniqueOrThrow({ where: { email: "jane@login.cuny.edu" } });
    const { post } = await res.json();
    expect(post.authorId).toBe(me.id);
  });
});
