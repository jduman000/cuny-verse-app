import { describe, it, expect } from "vitest";
import { isCunyEmail, normalizeEmail } from "../src/email-domain";

describe("isCunyEmail", () => {
  it.each([
    "jane.doe12@login.cuny.edu",
    "Jane.Doe12@LOGIN.CUNY.EDU",
    "  jane.doe12@login.cuny.edu  ",
  ])("accepts %j", (email) => {
    expect(isCunyEmail(email)).toBe(true);
  });

  it.each([
    "jane@gmail.com",
    "jane@cuny.edu",
    "jane@qc.cuny.edu",
    "jane@evillogin.cuny.edu",
    "jane@login.cuny.edu.evil.com",
    "jane@sub.login.cuny.edu",
    "@login.cuny.edu",
    "jane@x@login.cuny.edu",
    "login.cuny.edu",
    "",
  ])("rejects %j", (email) => {
    expect(isCunyEmail(email)).toBe(false);
  });
});

describe("normalizeEmail", () => {
  it("trims and lowercases", () => {
    expect(normalizeEmail("  Jane@Login.CUNY.edu ")).toBe("jane@login.cuny.edu");
  });
});
