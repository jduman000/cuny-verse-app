"use client";

import { useState } from "react";

// This is an initial prototype selection, not the full CUNY directory.
const sampleColleges = [
  { id: "queens-college", name: "Queens College" },
  { id: "brooklyn-college", name: "Brooklyn College" },
  { id: "hunter-college", name: "Hunter College" },
  { id: "city-college", name: "City College" },
];

// These are illustrative courses, not a live course catalog.
const sampleChannels = [
  { collegeId: "queens-college", code: "CS 111", name: "Introduction to Programming" },
  { collegeId: "queens-college", code: "CS 211", name: "Object-Oriented Programming in C++" },
  { collegeId: "queens-college", code: "CS 313", name: "Data Structures" },
];

export default function ChannelBrowser() {
  // Each input has its own state; the displayed cards are derived from both.
  const [collegeId, setCollegeId] = useState("queens-college");
  const [searchText, setSearchText] = useState("");
  const query = searchText.trim().toLowerCase();

  const selectedCollege = sampleColleges.find((college) => college.id === collegeId) ?? sampleColleges[0];
  const collegeChannels = sampleChannels.filter((channel) => channel.collegeId === collegeId);
  const hasSamples = collegeChannels.length > 0;

  function chooseCollege(nextCollegeId: string) {
    if (!sampleColleges.some((college) => college.id === nextCollegeId)) return;
    setCollegeId(nextCollegeId);
    setSearchText("");
  }

  // Calculate the results from state instead of storing a second copy.
  const filteredChannels = collegeChannels.filter(
    (channel) =>
      channel.code.toLowerCase().includes(query) ||
      channel.name.toLowerCase().includes(query),
  );

  return (
    <section aria-labelledby="channel-browser-heading" className="space-y-6">
      <div>
        <h2 id="channel-browser-heading" className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
          {selectedCollege.name} — sample channels
        </h2>
        <p id="sample-catalog-note" className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
          Choose from four colleges in this prototype. Only Queens College has sample courses so far. These are not live class discussions or a complete course catalog.
        </p>
      </div>

      <div className="grid max-w-3xl gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="college-select" className="block text-sm font-semibold text-slate-800">
            Choose your college
          </label>
          <select
            id="college-select"
            value={collegeId}
            onChange={(event) => chooseCollege(event.target.value)}
            aria-describedby="sample-catalog-note"
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            {sampleColleges.map((college) => (
              <option key={college.id} value={college.id}>{college.name}</option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <label htmlFor="class-search" className="block text-sm font-semibold text-slate-800">
            Search classes
          </label>
          <input
            id="class-search"
            type="search"
            disabled={!hasSamples}
            aria-describedby="sample-catalog-note"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder={hasSamples ? "Try CS 211 or programming" : "No sample courses yet"}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
          />
        </div>
      </div>

      {!hasSamples ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <p role="status" className="text-sm text-slate-600">
            No sample channels available for this college yet.
          </p>
          <button
            type="button"
            onClick={() => chooseCollege("queens-college")}
            className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
          >
            Show Queens College samples
          </button>
        </div>
      ) : (
        <p role="status" className="text-sm text-slate-600">
          {filteredChannels.length === 0
            ? "No classes found. Try another search."
            : `${filteredChannels.length} sample ${filteredChannels.length === 1 ? "channel" : "channels"} found.`}
        </p>
      )}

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
