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
    <section aria-labelledby="channel-browser-heading" className="space-y-6">
      <div>
        <h2 id="channel-browser-heading" className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
          Queens College — sample channels
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
          Explore the search with three illustrative courses. Queens College is our sample campus; CUNYVerse is intended for students across CUNY. These are not live class discussions.
        </p>
      </div>

      <div className="max-w-xl space-y-2">
        <label htmlFor="class-search" className="block text-sm font-semibold text-slate-800">
          Search classes
        </label>
        <input
          id="class-search"
          type="search"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          placeholder="Try CS 211 or programming"
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        />
      </div>

      <p role="status" className="text-sm text-slate-600">
        {filteredChannels.length === 0
          ? "No classes found. Try another search."
          : `${filteredChannels.length} sample ${filteredChannels.length === 1 ? "channel" : "channels"} found.`}
      </p>

      {filteredChannels.length > 0 && (
        <ul className="grid gap-4 md:grid-cols-3">
          {filteredChannels.map((channel) => (
            <li
              key={channel.code}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-6"
            >
              <p className="mb-5 text-xs font-semibold uppercase tracking-wider text-blue-700">Sample channel</p>
              <h3 className="text-xl font-bold text-blue-950">{channel.code}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{channel.name}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
