// The default-deny gate: signed-out requests reach only public paths.
import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "../middleware";

function request(path: string, cookie?: string) {
  return new NextRequest(new URL(path, "http://localhost:3000"), {
    headers: cookie ? { cookie } : {},
  });
}

const SESSION_COOKIE = "better-auth.session_token=some-token";

describe("middleware without a session cookie", () => {
  it.each(["/", "/channels/queens-college-cs-211", "/welcome"])("redirects page %s to /login", (path) => {
    const res = middleware(request(path));
    expect(res.status).toBe(307);
    expect(new URL(res.headers.get("location")!).pathname).toBe("/login");
  });

  it("answers API routes with 401 in the standard error shape", async () => {
    const res = middleware(request("/api/posts"));
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: { code: "UNAUTHENTICATED", message: "Sign in required" } });
  });

  it.each(["/login", "/api/health", "/api/auth/email-otp/send-verification-otp", "/api/auth/get-session"])(
    "lets public path %s through",
    (path) => {
      const res = middleware(request(path));
      expect(res.headers.get("x-middleware-next")).toBe("1");
    },
  );

  it("does not treat look-alike paths as public", () => {
    expect(middleware(request("/loginx")).status).toBe(307);
    expect(middleware(request("/api/healthcheck")).status).toBe(401);
  });
});

describe("middleware with a session cookie", () => {
  it.each(["/", "/api/posts"])("lets %s through to the server-side session check", (path) => {
    const res = middleware(request(path, SESSION_COOKIE));
    expect(res.headers.get("x-middleware-next")).toBe("1");
  });
});
