// Email-code sign-in against an in-memory PGlite database: the domain rule,
// code checks, sign-up on first sign-in, and the fixed 30-day session.
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from "vitest";

type Auth = import("../src/auth").Auth;
type PrismaClient = import("@project/db").PrismaClient;

let auth: Auth;
let prisma: PrismaClient;
const sent: { email: string; code: string }[] = [];

beforeAll(async () => {
  process.env.PGLITE_DATA_DIR = "memory://";
  delete process.env.DATABASE_URL;
  prisma = (await import("@project/db")).prisma;
  const { createAuth } = await import("../src/auth");
  auth = createAuth({
    sendCode: async (email, code) => {
      sent.push({ email, code });
    },
  });
}, 30000);

beforeEach(async () => {
  sent.length = 0;
  await prisma.session.deleteMany();
  await prisma.verification.deleteMany();
  await prisma.student.deleteMany();
});

afterEach(() => {
  vi.useRealTimers();
});

const EMAIL = "jane.doe12@login.cuny.edu";
const DAY_MS = 24 * 60 * 60 * 1000;

function sendCode(email: string) {
  return auth.api.sendVerificationOTP({ body: { email, type: "sign-in" } });
}

async function signIn(email: string, otp: string) {
  const { headers } = await auth.api.signInEmailOTP({ body: { email, otp }, returnHeaders: true });
  const cookie = headers.get("set-cookie")?.split(";")[0];
  if (!cookie) throw new Error("no session cookie set");
  return new Headers({ cookie });
}

async function errorCode(promise: Promise<unknown>): Promise<string | undefined> {
  try {
    await promise;
  } catch (err) {
    return (err as { body?: { code?: string } }).body?.code;
  }
  throw new Error("expected the call to fail");
}

describe("sending a code", () => {
  it.each(["jane@gmail.com", "jane@evillogin.cuny.edu", "jane@qc.cuny.edu"])(
    "rejects %s without creating or sending a code",
    async (email) => {
      expect(await errorCode(sendCode(email))).toBe("EMAIL_NOT_CUNY");
      expect(sent).toHaveLength(0);
      expect(await prisma.verification.count()).toBe(0);
    },
  );

  it("sends a 6-digit code to a CUNY address", async () => {
    await sendCode(EMAIL);
    expect(sent).toHaveLength(1);
    expect(sent[0]!.email).toBe(EMAIL);
    expect(sent[0]!.code).toMatch(/^\d{6}$/);
  });

  it("accepts the local origin in development when a proxied base URL is configured", async () => {
    const previousUrl = process.env.BETTER_AUTH_URL;
    try {
      process.env.BETTER_AUTH_URL = "https://example.app.github.dev";
      const { createAuth } = await import("../src/auth");
      const proxiedAuth = createAuth({ sendCode: async (email, code) => { sent.push({ email, code }); } });

      await expect(proxiedAuth.api.sendVerificationOTP({
        body: { email: EMAIL, type: "sign-in" },
        headers: new Headers({ origin: "http://localhost:3000" }),
      })).resolves.toBeDefined();
    } finally {
      if (previousUrl === undefined) delete process.env.BETTER_AUTH_URL;
      else process.env.BETTER_AUTH_URL = previousUrl;
    }
  });

  it("does not store the code in plain text", async () => {
    await sendCode(EMAIL);
    const rows = await prisma.verification.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0]!.value).not.toContain(sent[0]!.code);
  });
});

describe("signing in with a code", () => {
  it("creates the student on first sign-in, verified and without a name", async () => {
    await sendCode(EMAIL);
    const headers = await signIn(EMAIL, sent[0]!.code);

    const session = await auth.api.getSession({ headers });
    expect(session?.user.email).toBe(EMAIL);

    const student = await prisma.student.findUniqueOrThrow({ where: { email: EMAIL } });
    expect(student.emailVerified).toBe(true);
    expect(student.name).toBe("");
  });

  it("signs an existing student back in without creating another", async () => {
    await sendCode(EMAIL);
    await signIn(EMAIL, sent[0]!.code);
    await sendCode(EMAIL);
    await signIn(EMAIL, sent[1]!.code);
    expect(await prisma.student.count()).toBe(1);
  });

  it("rejects a wrong code", async () => {
    await sendCode(EMAIL);
    const wrong = sent[0]!.code === "000000" ? "111111" : "000000";
    expect(await errorCode(signIn(EMAIL, wrong))).toBe("INVALID_OTP");
    expect(await prisma.student.count()).toBe(0);
  });

  it("rejects the right code after three wrong attempts", async () => {
    await sendCode(EMAIL);
    const code = sent[0]!.code;
    const wrong = code === "000000" ? "111111" : "000000";
    for (let i = 0; i < 3; i++) await errorCode(signIn(EMAIL, wrong));
    expect(await errorCode(signIn(EMAIL, code))).toBe("TOO_MANY_ATTEMPTS");
    expect(await prisma.student.count()).toBe(0);
  });

  it("rejects an earlier code once a new one is sent", async () => {
    await sendCode(EMAIL);
    await sendCode(EMAIL);
    const [first, second] = [sent[0]!.code, sent[1]!.code];
    if (first !== second) expect(await errorCode(signIn(EMAIL, first))).toBe("INVALID_OTP");
    await signIn(EMAIL, second);
  });

  it("rejects a code after 10 minutes", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    await sendCode(EMAIL);
    vi.setSystemTime(Date.now() + 10 * 60 * 1000 + 1000);
    expect(await errorCode(signIn(EMAIL, sent[0]!.code))).toBe("OTP_EXPIRED");
  });

  it("rejects sign-in for a non-CUNY address before checking any code", async () => {
    expect(await errorCode(signIn("jane@gmail.com", "123456"))).toBe("EMAIL_NOT_CUNY");
  });
});

describe("session length", () => {
  it("lasts 30 days from the code and is not extended by use", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const start = Date.now();
    await sendCode(EMAIL);
    const headers = await signIn(EMAIL, sent[0]!.code);

    const first = await auth.api.getSession({ headers });
    const expiresAt = new Date(first!.session.expiresAt).getTime();
    expect(Math.abs(expiresAt - (start + 30 * DAY_MS))).toBeLessThan(60_000);

    // Use the session on day 5 (past the 1-day refresh point Better Auth
    // would use by default): expiry must not move.
    vi.setSystemTime(start + 5 * DAY_MS);
    const later = await auth.api.getSession({ headers });
    expect(new Date(later!.session.expiresAt).getTime()).toBe(expiresAt);

    vi.setSystemTime(start + 30 * DAY_MS + 60_000);
    expect(await auth.api.getSession({ headers })).toBeNull();
  });
});
