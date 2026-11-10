"use client";

import { useEffect, useState } from "react";

type PostSummary = {
  id: string;
  title: string;
  content: string | null;
};

type PostsState =
  | { status: "loading" }
  | { status: "success"; posts: PostSummary[] }
  | { status: "error" };

// A successful HTTP response can still contain unexpected data.
function isPostsResponse(value: unknown): value is { posts: PostSummary[] } {
  if (typeof value !== "object" || value === null || !("posts" in value)) {
    return false;
  }

  return (
    Array.isArray(value.posts) &&
    value.posts.every(
      (post: unknown) =>
        typeof post === "object" &&
        post !== null &&
        "id" in post && typeof post.id === "string" &&
        "title" in post && typeof post.title === "string" &&
        "content" in post &&
        (post.content === null || typeof post.content === "string"),
    )
  );
}

export function PostsLoading() {
  return (
    <div role="status" className="space-y-4">
      <p className="text-sm text-slate-600">Loading your posts…</p>
      <div aria-hidden="true" className="grid gap-4 sm:grid-cols-2">
        {[0, 1].map((item) => (
          <div key={item} className="space-y-3 rounded-2xl border border-slate-200 p-6 motion-safe:animate-pulse">
            <div className="h-5 w-2/3 rounded bg-slate-200" />
            <div className="h-4 w-full rounded bg-slate-100" />
            <div className="h-4 w-4/5 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MyPosts() {
  const [state, setState] = useState<PostsState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  // Fetch when this component mounts, and whenever Retry or Refresh is used.
  useEffect(() => {
    const controller = new AbortController();

    async function loadPosts() {
      try {
        const response = await fetch("/api/posts", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Posts request failed");

        const data: unknown = await response.json();
        if (!isPostsResponse(data)) throw new Error("Invalid posts response");

        if (!controller.signal.aborted) {
          setState({ status: "success", posts: data.posts });
        }
      } catch {
        if (!controller.signal.aborted) setState({ status: "error" });
      }
    }

    void loadPosts();
    // Ignore late responses after leaving the page or starting a new attempt.
    return () => controller.abort();
  }, [attempt]);

  function reload() {
    setState({ status: "loading" });
    setAttempt((previous) => previous + 1);
  }

  const buttonClassName =
    "mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700";

  return (
    <div aria-busy={state.status === "loading"} className="space-y-5">
      {state.status === "loading" && <PostsLoading />}

      {state.status === "error" && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <p role="alert" className="text-sm text-red-900">
            We couldn’t load your posts.
          </p>
          <button type="button" onClick={reload} className={buttonClassName}>
            Retry
          </button>
        </div>
      )}

      {state.status === "success" && state.posts.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <p role="status" className="text-slate-700">You haven’t posted yet.</p>
          <button type="button" onClick={reload} className={buttonClassName}>
            Refresh
          </button>
        </div>
      )}

      {state.status === "success" && state.posts.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2">
          {state.posts.map((post) => (
            <li key={post.id} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="break-words text-lg font-semibold text-blue-950">{post.title}</h3>
              {post.content && (
                <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
                  {post.content}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
