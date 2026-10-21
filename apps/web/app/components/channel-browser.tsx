"use client";

import { useState } from "react";

// These are illustrative courses, not a live course catalog.
const sampleChannels = [
  { code: "CS 111", name: "Introduction to Programming" },
  { code: "CS 211", name: "Object-Oriented Programming in C++" },
  { code: "CS 313", name: "Data Structures" },
];

export default function ChannelBrowser() {
  // React remembers searchText between renders. setSearchText updates it.
  const [searchText, setSearchText] = useState("");
  const query = searchText.trim().toLowerCase();

  // Calculate the results from state instead of storing a second copy.
  const filteredChannels = sampleChannels.filter(
    (channel) =>
      channel.code.toLowerCase().includes(query) ||
      channel.name.toLowerCase().includes(query),
  );

  return (
    <section aria-labelledby="channel-browser-heading" className="space-y-4">
      <div>
        <h2 id="channel-browser-heading" className="text-xl font-semibold">
          Find a class channel
        </h2>
        <p className="text-sm text-neutral-500">
          Sample channels for this prototype. These are not live class discussions.
        </p>
      </div>

      <div className="space-y-2">
        <label htmlFor="class-search" className="block font-medium">
          Search classes
        </label>
        <input
          id="class-search"
          type="search"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          placeholder="Try CS 211 or programming"
          className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-neutral-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        />
      </div>

      <p role="status" className="text-sm text-neutral-600">
        {filteredChannels.length === 0
          ? "No classes found. Try another search."
          : `${filteredChannels.length} sample ${filteredChannels.length === 1 ? "channel" : "channels"} found.`}
      </p>

      {filteredChannels.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2">
          {filteredChannels.map((channel) => (
            <li
              key={channel.code}
              className="rounded-lg border border-neutral-200 bg-neutral-50 p-5"
            >
              <h3 className="font-semibold">{channel.code}</h3>
              <p className="mt-1 text-neutral-600">{channel.name}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
