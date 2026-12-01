import { describe, it, expect } from "vitest";
import { CompleteProfile } from "../src/schemas/profile";

describe("CompleteProfile", () => {
  it("accepts and trims a name", () => {
    expect(CompleteProfile.parse({ name: "  Jane Doe  " })).toEqual({ name: "Jane Doe" });
  });

  it.each([{}, { name: "" }, { name: "   " }, { name: 42 }])("rejects %j", (input) => {
    const result = CompleteProfile.safeParse(input);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe("Name is required");
  });

  it("rejects names over 80 characters", () => {
    expect(CompleteProfile.safeParse({ name: "a".repeat(81) }).success).toBe(false);
    expect(CompleteProfile.safeParse({ name: "a".repeat(80) }).success).toBe(true);
  });
});
