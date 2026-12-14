"use client";

import { Avatar } from "./community-shell";
import { useEffect, useState, type FormEvent } from "react";

type Author = { name: string };
type Reply = { id: string; content: string; createdAt: string; author: Author };
type Post = {
  id: string;
  title: string;
  content: string | null;
  createdAt: string;
  author: Author;
  replies: Reply[];
};

type DiscussionState =
  | { status: "loading" }
  | { status: "success"; posts: Post[] }
  | { status: "unavailable" }
  | { status: "error" };

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isAuthor(value: unknown): value is Author {
  return isObject(value) && typeof value.name === "string";
}

function isReply(value: unknown): value is Reply {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    typeof value.content === "string" &&
    typeof value.createdAt === "string" &&
    isAuthor(value.author)
  );
}

function isPost(value: unknown): value is Post {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    (value.content === null || typeof value.content === "string") &&
    typeof value.createdAt === "string" &&
    isAuthor(value.author) &&
    Array.isArray(value.replies) &&
    value.replies.every(isReply)
  );
}

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

// Reads the API error message when present; never shows raw errors.
async function errorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  try {
    const data: unknown = await response.json();
    if (
      response.status === 400 &&
      isObject(data) &&
      isObject(data.error) &&
      typeof data.error.message === "string"
    ) {
      return data.error.message;
    }
  } catch {
    // Fall through to the generic message.
  }
  return fallback;
}

const inputClassName =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";
const primaryButtonClassName =
  "rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700";

function NewPostForm({
  channelId,
  studentName,
  onCreated,
}: {
  channelId: string;
  studentName: string;
  onCreated: (post: Post) => void;
}) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [identity, setIdentity] = useState<"named" | "anonymous">("named");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/channels/${encodeURIComponent(channelId)}/posts`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            title,
            content: content.trim() ? content : null,
            anonymous: identity === "anonymous",
          }),
        },
      );
      if (!response.ok) {
        setError(
          await errorMessage(
            response,
            "We couldn’t publish your post. Try again.",
          ),
        );
        return;
      }
      const data: unknown = await response.json();
      if (!isObject(data) || !isPost(data.post))
        throw new Error("Invalid post response");
      onCreated(data.post);
      setTitle("");
      setContent("");
      setIdentity("named");
    } catch {
      setError("We couldn’t publish your post. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="post-composer space-y-3 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="composer-heading">
        <Avatar name={studentName} />
        <div>
          <h3 className="text-base font-semibold text-blue-950">
            Start a discussion
          </h3>
          <p>What’s on your mind, {studentName.split(" ")[0]}?</p>
        </div>
      </div>
      <div className="space-y-1">
        <label
          htmlFor="post-title"
          className="text-sm font-medium text-slate-700"
        >
          Title
        </label>
        <input
          id="post-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={200}
          placeholder="What do you want to ask or share?"
          className={inputClassName}
        />
      </div>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-slate-700">Post as</legend>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="radio"
            name="post-identity"
            value="named"
            checked={identity === "named"}
            onChange={() => setIdentity("named")}
            className="accent-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          />
          {studentName}
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="radio"
            name="post-identity"
            value="anonymous"
            checked={identity === "anonymous"}
            onChange={() => setIdentity("anonymous")}
            className="accent-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          />
          Anonymous
        </label>
      </fieldset>
      <div className="space-y-1">
        <label
          htmlFor="post-content"
          className="text-sm font-medium text-slate-700"
        >
          Details <span className="font-normal text-slate-500">(optional)</span>
        </label>
        <textarea
          id="post-content"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          maxLength={10000}
          rows={3}
          className={inputClassName}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={submitting}
        className={primaryButtonClassName}
      >
        {submitting ? "Posting…" : "Post"}
      </button>
    </form>
  );
}

function ReplyForm({
  postId,
  onCreated,
}: {
  postId: string;
  onCreated: (reply: Reply) => void;
}) {
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputId = `reply-${postId}`;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!content.trim()) {
      setError("Reply is required");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/posts/${encodeURIComponent(postId)}/replies`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ content }),
        },
      );
      if (!response.ok) {
        setError(
          await errorMessage(
            response,
            "We couldn’t send your reply. Try again.",
          ),
        );
        return;
      }
      const data: unknown = await response.json();
      if (!isObject(data) || !isReply(data.reply))
        throw new Error("Invalid reply response");
      onCreated(data.reply);
      setContent("");
    } catch {
      setError("We couldn’t send your reply. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-2">
      <label htmlFor={inputId} className="sr-only">
        Write a reply
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={inputId}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          maxLength={5000}
          placeholder="Write a reply…"
          className={inputClassName}
        />
        <button
          type="submit"
          disabled={submitting}
          className={`${primaryButtonClassName} shrink-0`}
        >
          {submitting ? "Sending…" : "Reply"}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </form>
  );
}

function PostCard({
  post,
  onReply,
}: {
  post: Post;
  onReply: (postId: string, reply: Reply) => void;
}) {
  const headingId = `post-${post.id}-title`;
  return (
    <article
      aria-labelledby={headingId}
      className="discussion-post rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="post-author">
        <Avatar name={post.author.name} />
        <p className="text-xs text-slate-500">
          <span className="font-semibold text-slate-700">
            {post.author.name}
          </span>
          {" · "}
          <time dateTime={post.createdAt}>{formatTime(post.createdAt)}</time>
        </p>
      </div>
      <h3
        id={headingId}
        className="mt-2 break-words text-lg font-semibold text-blue-950"
      >
        {post.title}
      </h3>
      {post.content && (
        <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-slate-700">
          {post.content}
        </p>
      )}

      <div className="mt-5 border-t border-slate-100 pt-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {post.replies.length === 1
            ? "1 reply"
            : `${post.replies.length} replies`}
        </p>
        {post.replies.length > 0 && (
          <ul className="mt-3 space-y-3">
            {post.replies.map((reply) => (
              <li key={reply.id} className="rounded-xl bg-slate-50 px-4 py-3">
                <p className="text-xs text-slate-500">
                  <Avatar name={reply.author.name} small />
                  <span className="font-semibold text-slate-700">
                    {reply.author.name}
                  </span>
                  {" · "}
                  <time dateTime={reply.createdAt}>
                    {formatTime(reply.createdAt)}
                  </time>
                </p>
                <p className="mt-1 whitespace-pre-line break-words text-sm text-slate-700">
                  {reply.content}
                </p>
              </li>
            ))}
          </ul>
        )}
        <ReplyForm
          postId={post.id}
          onCreated={(reply) => onReply(post.id, reply)}
        />
      </div>
    </article>
  );
}

export default function ChannelDiscussion({
  channelId,
  studentName,
}: {
  channelId: string;
  studentName: string;
}) {
  const [state, setState] = useState<DiscussionState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(
          `/api/channels/${encodeURIComponent(channelId)}/posts`,
          {
            cache: "no-store",
            signal: controller.signal,
          },
        );
        if (response.status === 404) {
          if (!controller.signal.aborted) setState({ status: "unavailable" });
          return;
        }
        if (!response.ok) throw new Error("Discussion request failed");
        const data: unknown = await response.json();
        if (
          !isObject(data) ||
          !Array.isArray(data.posts) ||
          !data.posts.every(isPost)
        ) {
          throw new Error("Invalid discussion response");
        }
        if (!controller.signal.aborted)
          setState({ status: "success", posts: data.posts });
      } catch {
        if (!controller.signal.aborted) setState({ status: "error" });
      }
    }

    void load();
    return () => controller.abort();
  }, [channelId, attempt]);

  function reload() {
    setState({ status: "loading" });
    setAttempt((previous) => previous + 1);
  }

  async function join() {
    setJoining(true);
    setJoinError(null);
    try {
      const response = await fetch(
        `/api/channels/${encodeURIComponent(channelId)}/membership`,
        {
          method: "POST",
        },
      );
      if (!response.ok) {
        setJoinError(
          response.status === 404
            ? "This channel isn’t available to join."
            : "We couldn’t join this channel. Try again.",
        );
        return;
      }
      setState({ status: "loading" });
      setAttempt((previous) => previous + 1);
    } catch {
      setJoinError("We couldn’t join this channel. Try again.");
    } finally {
      setJoining(false);
    }
  }

  function addPost(post: Post) {
    setState((current) =>
      current.status === "success"
        ? { status: "success", posts: [post, ...current.posts] }
        : current,
    );
  }

  function addReply(postId: string, reply: Reply) {
    setState((current) =>
      current.status === "success"
        ? {
            status: "success",
            posts: current.posts.map((post) =>
              post.id === postId
                ? { ...post, replies: [...post.replies, reply] }
                : post,
            ),
          }
        : current,
    );
  }

  return (
    <div aria-busy={state.status === "loading"} className="space-y-5">
      {state.status === "loading" && (
        <div role="status" className="space-y-4">
          <p className="text-sm text-slate-600">Loading discussions…</p>
          <div aria-hidden="true" className="space-y-4">
            {[0, 1].map((item) => (
              <div
                key={item}
                className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 motion-safe:animate-pulse"
              >
                <div className="h-3 w-1/4 rounded bg-slate-100" />
                <div className="h-5 w-2/3 rounded bg-slate-200" />
                <div className="h-4 w-full rounded bg-slate-100" />
              </div>
            ))}
          </div>
        </div>
      )}

      {state.status === "unavailable" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-700">
            Join this channel to read and post in its discussion.
          </p>
          {joinError && (
            <p role="alert" className="mt-3 text-sm text-red-700">
              {joinError}
            </p>
          )}
          <button
            type="button"
            onClick={join}
            disabled={joining}
            className={`${primaryButtonClassName} mt-4`}
          >
            {joining ? "Joining…" : "Join channel"}
          </button>
        </div>
      )}

      {state.status === "error" && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <p role="alert" className="text-sm text-red-900">
            We couldn’t load this discussion.
          </p>
          <button
            type="button"
            onClick={reload}
            className={`${primaryButtonClassName} mt-4`}
          >
            Retry
          </button>
        </div>
      )}

      {state.status === "success" && (
        <>
          <NewPostForm
            channelId={channelId}
            studentName={studentName}
            onCreated={addPost}
          />
          {state.posts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6">
              <p className="text-sm text-slate-700">
                No posts yet. Start the first discussion above.
              </p>
              <button
                type="button"
                onClick={reload}
                className={`${primaryButtonClassName} mt-4`}
              >
                Refresh
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {state.posts.map((post) => (
                <PostCard key={post.id} post={post} onReply={addReply} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
