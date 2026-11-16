import { describe, expect, it } from "vitest";
import { filterChannels, type Channel } from "../app/components/channel-filter";

// Separate fixtures make cross-college mistakes visible, even when codes match.
const queens111 = {
  collegeId: "queens-college",
  code: "CS 111",
  name: "Introduction to Programming",
};
const queens211 = {
  collegeId: "queens-college",
  code: "CS 211",
  name: "Object-Oriented Programming in C++",
};
const queens313 = {
  collegeId: "queens-college",
  code: "CS 313",
  name: "Data Structures",
};
const brooklyn211 = {
  collegeId: "brooklyn-college",
  code: "CS 211",
  name: "Programming Example",
};
const channels: Channel[] = [queens111, brooklyn211, queens211, queens313];

describe("filterChannels", () => {
  it("finds a course by its code within the selected college", () => {
    // Arrange: use the mixed-college fixture above.
    // Act: search Queens College for CS 211.
    const result = filterChannels(channels, "queens-college", "CS 211");
    // Assert: the identically coded Brooklyn example must not appear.
    expect(result).toEqual([queens211]);
  });

  it("finds a course by a substring of its name", () => {
    expect(filterChannels(channels, "queens-college", "Structures"))
      .toEqual([queens313]);
  });

  it("matches names regardless of capitalization", () => {
    expect(filterChannels(channels, "queens-college", "pRoGrAmMiNg"))
      .toEqual([queens111, queens211]);
  });

  it("ignores capitalization and surrounding spaces in course-code searches", () => {
    expect(filterChannels(channels, "queens-college", "  cs 211  "))
      .toEqual([queens211]);
  });

  it.each(["", "   ", "\t\n"])(
    "returns the selected college's channels in input order for a blank query %j",
    (query) => {
      expect(filterChannels(channels, "queens-college", query))
        .toEqual([queens111, queens211, queens313]);
    },
  );

  it("returns no matches for an unknown course", () => {
    expect(filterChannels(channels, "queens-college", "biology"))
      .toEqual([]);
  });

  it("does not show Queens samples when Brooklyn College is selected", () => {
    expect(filterChannels(channels, "brooklyn-college", "programming"))
      .toEqual([brooklyn211]);
  });

  it("returns an empty list for a college without samples", () => {
    expect(filterChannels(channels, "hunter-college", ""))
      .toEqual([]);
  });

  it("handles an empty channel list", () => {
    expect(filterChannels([], "queens-college", "CS 211"))
      .toEqual([]);
  });

  it("does not modify the input list or its channel records", () => {
    const frozen = Object.freeze(channels.map((channel) => Object.freeze({ ...channel })));
    const before = frozen.map((channel) => ({ ...channel }));
    const result = filterChannels(frozen, "queens-college", "CS 211");

    expect(result).toEqual([queens211]);
    expect(frozen).toEqual(before);
    expect(result).not.toBe(frozen);
  });
});
