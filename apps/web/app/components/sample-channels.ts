import type { Channel } from "./channel-filter";

// Initial prototype choices, not the full CUNY directory.
export const sampleColleges = [
  { id: "queens-college", name: "Queens College" },
  { id: "brooklyn-college", name: "Brooklyn College" },
  { id: "hunter-college", name: "Hunter College" },
  { id: "city-college", name: "City College" },
];

// Both the browser and detail pages read this same illustrative data.
export const sampleChannels: Channel[] = [
  { collegeId: "queens-college", code: "CS 111", name: "Introduction to Programming" },
  { collegeId: "queens-college", code: "CS 211", name: "Object-Oriented Programming in C++" },
  { collegeId: "queens-college", code: "CS 313", name: "Data Structures" },
];

// Example: queens-college + CS 211 becomes queens-college-cs-211.
export function getSampleChannelId(channel: Channel): string {
  return `${channel.collegeId}-${channel.code.toLowerCase().replace(/\s+/g, "-")}`;
}

export function findSampleChannel(channelId: string): Channel | undefined {
  return sampleChannels.find((channel) => getSampleChannelId(channel) === channelId);
}
