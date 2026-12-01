import { describe, expect, it } from "vitest";
import { CreateChannelPost, CreateReply } from "../src/schemas/discussion";

describe("CreateChannelPost", () => {
  it("accepts a title with no content and defaults content to null", () => {
    const result = CreateChannelPost.safeParse({ title: "Midterm review?" });
    expect(result.success).toBe(true);
    expect(result.success && result.data.content).toBeNull();
    expect(result.success && result.data.anonymous).toBe(false);
  });

  it("accepts anonymous attribution", () => {
    const result = CreateChannelPost.safeParse({ title: "Question", anonymous: true });
    expect(result.success && result.data.anonymous).toBe(true);
  });

  it("rejects a non-boolean anonymity value", () => {
    expect(CreateChannelPost.safeParse({ title: "Question", anonymous: "yes" }).success).toBe(false);
  });

  it("rejects a blank title", () => {
    expect(CreateChannelPost.safeParse({ title: "   " }).success).toBe(false);
  });

  it("rejects a title over 200 characters", () => {
    expect(CreateChannelPost.safeParse({ title: "x".repeat(201) }).success).toBe(false);
  });
});

describe("CreateReply", () => {
  it("accepts and trims a reply", () => {
    const result = CreateReply.safeParse({ content: "  Same here  " });
    expect(result.success && result.data.content).toBe("Same here");
  });

  it("rejects an empty reply", () => {
    expect(CreateReply.safeParse({ content: "  " }).success).toBe(false);
    expect(CreateReply.safeParse({}).success).toBe(false);
  });

  it("rejects a reply over 5000 characters", () => {
    expect(CreateReply.safeParse({ content: "x".repeat(5001) }).success).toBe(false);
  });
});
