import { describe, expect, it } from "vitest";
import { findSampleChannel, getSampleChannelId, sampleChannels } from "../app/components/sample-channels";

describe("sample channel navigation", () => {
  it.each([
    ["queens-college-cs-111", "CS 111", "Introduction to Programming"],
    ["queens-college-cs-211", "CS 211", "Object-Oriented Programming in C++"],
    ["queens-college-cs-313", "CS 313", "Data Structures"],
  ])("resolves %s to the correct course", (id, code, name) => {
    expect(findSampleChannel(id)).toEqual({ collegeId: "queens-college", code, name });
  });

  it("generates the expected ID for a channel card", () => {
    expect(getSampleChannelId({
      collegeId: "queens-college", code: "CS 211", name: "Example",
    })).toBe("queens-college-cs-211");
  });

  it.each(["", "missing", "brooklyn-college-cs-211", "queens-college-cs-999", "__proto__"])(
    "does not resolve unknown ID %j", (id) => {
      expect(findSampleChannel(id)).toBeUndefined();
    },
  );

  it("gives every sample channel a unique ID", () => {
    const ids = sampleChannels.map(getSampleChannelId);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
