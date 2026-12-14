"use client";

import Link from "next/link";
import { useState } from "react";
import { filterChannels } from "./channel-filter";
import {
  getSampleChannelId,
  sampleChannels,
  sampleColleges,
} from "./sample-channels";

export default function ChannelBrowser() {
  // Each input has its own state; the displayed cards are derived from both.
  const [collegeId, setCollegeId] = useState("queens-college");
  const [searchText, setSearchText] = useState("");

  const selectedCollege =
    sampleColleges.find((college) => college.id === collegeId) ??
    sampleColleges[0];
  const collegeChannels = sampleChannels.filter(
    (channel) => channel.collegeId === collegeId,
  );
  const hasSamples = collegeChannels.length > 0;

  function chooseCollege(nextCollegeId: string) {
    if (!sampleColleges.some((college) => college.id === nextCollegeId)) return;
    setCollegeId(nextCollegeId);
    setSearchText("");
  }

  // Calculate the results from state instead of storing a second copy.
  const filteredChannels = filterChannels(
    sampleChannels,
    collegeId,
    searchText,
  );

  return (
    <section
      aria-labelledby="channel-browser-heading"
      className="channel-browser space-y-6"
    >
      <div className="section-heading">
        <div>
          <p className="eyebrow">Find your people</p>
          <h2
            id="channel-browser-heading"
            className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl"
          >
            Explore channels
          </h2>
          <p
            id="sample-catalog-note"
            className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600"
          >
            Choose a campus and find a class conversation. Queens College has
            three demo channels with working discussions. More campuses are on
            the way.
          </p>
        </div>
      </div>

      <div className="channel-filters grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="college-select"
            className="block text-sm font-semibold text-slate-800"
          >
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
              <option key={college.id} value={college.id}>
                {college.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <label
            htmlFor="class-search"
            className="block text-sm font-semibold text-slate-800"
          >
            Search classes
          </label>
          <input
            id="class-search"
            type="search"
            disabled={!hasSamples}
            aria-describedby="sample-catalog-note"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder={
              hasSamples ? "Try CS 211 or programming" : "No sample courses yet"
            }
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
        <ul className="channel-grid grid gap-4 md:grid-cols-3">
          {filteredChannels.map((channel) => (
            <li key={getSampleChannelId(channel)} className="course-card">
              <Link
                href={`/channels/${getSampleChannelId(channel)}`}
                className="block h-full rounded-2xl p-6 transition-colors hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
              >
                <div className="course-card-top">
                  <span className="course-symbol" aria-hidden="true">
                    #
                  </span>
                  <span className="course-tag">Class channel</span>
                </div>
                <p className="course-campus">{selectedCollege.name}</p>
                <h3 className="text-xl font-bold text-blue-950">
                  {channel.code}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {channel.name}
                </p>
                <span className="mt-5 inline-block text-sm font-semibold text-blue-700">
                  Open discussion
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
