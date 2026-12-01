// The email seam: logs in dev, refuses in production without a key, and
// calls Resend when configured.
import { describe, it, expect, vi, afterEach } from "vitest";
import { sendSignInCode } from "../src/email";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("sendSignInCode", () => {
  it("does not call any email service when no key is set (dev)", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("RESEND_API_KEY", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await sendSignInCode("jane@login.cuny.edu", "123456");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("throws in production when no key is set, instead of logging the code", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("RESEND_API_KEY", "");
    await expect(sendSignInCode("jane@login.cuny.edu", "123456")).rejects.toThrow(/RESEND_API_KEY/);
  });

  it("sends through Resend with the code when configured", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("EMAIL_FROM", "CUNYVerse <no-reply@example.test>");
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await sendSignInCode("jane@login.cuny.edu", "123456");

    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers.Authorization).toBe("Bearer re_test");
    const body = JSON.parse(init.body);
    expect(body.to).toEqual(["jane@login.cuny.edu"]);
    expect(body.from).toBe("CUNYVerse <no-reply@example.test>");
    expect(body.text).toContain("123456");
  });

  it("throws when Resend rejects the request", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("EMAIL_FROM", "no-reply@example.test");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 403 })));
    await expect(sendSignInCode("jane@login.cuny.edu", "123456")).rejects.toThrow(/403/);
  });

  it("throws when a key is set without a sender address", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("EMAIL_FROM", "");
    await expect(sendSignInCode("jane@login.cuny.edu", "123456")).rejects.toThrow(/EMAIL_FROM/);
  });
});
