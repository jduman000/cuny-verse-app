import { describe, expect, it } from "vitest";
import { CreatePost } from "../src/schemas/post";

describe("CreatePost", () => {
  it("accepts a valid post", () => {
    const result = CreatePost.safeParse({
      title: "Study group this week",
      content: "Meet in the library after class.",
      spaceId: "space-queens-college",
    });

    expect(result.success).toBe(true);
  });

  it("rejects an empty title", () => {
    const result = CreatePost.safeParse({
      title: "   ",
      spaceId: "space-queens-college",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a missing space", () => {
    const result = CreatePost.safeParse({ title: "A post" });

    expect(result.success).toBe(false);
  });

  it("rejects a non-string title", () => {
    const result = CreatePost.safeParse({
      title: 42,
      spaceId: "space-queens-college",
    });

    expect(result.success).toBe(false);
  });
});