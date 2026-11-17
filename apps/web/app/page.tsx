import { Suspense } from "react";
import { requireStudent } from "@project/auth";
import ChannelBrowser from "./components/channel-browser";
import MyPosts, { PostsLoading } from "./components/my-posts";
import SignOutButton from "./components/sign-out-button";

export const dynamic = "force-dynamic";

export default async function Home() {
  const student = await requireStudent();

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <header className="flex items-center justify-between gap-4 border-b border-slate-200 py-6">
        <span className="text-xl font-extrabold tracking-tight text-blue-950">
          CUNY<span className="text-blue-700">Verse</span>
        </span>
        <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
          <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
            Student project · Prototype
          </span>
          <span className="text-sm text-slate-700">
            Signed in as <strong className="font-semibold text-blue-950">{student.name}</strong>
          </span>
          <SignOutButton />
        </div>
      </header>

      <main>
        <section aria-labelledby="welcome-heading" className="grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
              Many campuses. One community.
            </p>
            <h1 id="welcome-heading" className="text-5xl font-extrabold tracking-tight text-blue-950 sm:text-7xl">
              CUNYVerse
            </h1>
            <p className="mt-5 max-w-xl text-2xl font-medium leading-snug text-slate-800 sm:text-3xl">
              Connect with students across CUNY.
            </p>
            <p className="mt-5 max-w-lg leading-relaxed text-slate-600">
              College is easier when you can figure things out together.
              We’re building a place to find classmates, ask questions,
              and share what helps.
            </p>
            <p className="mt-6 text-sm text-slate-500">
              Start below with our searchable sample class channels.
            </p>
          </div>

          <aside aria-label="The CUNYVerse idea" className="rounded-3xl border border-blue-100 bg-blue-50 p-7 sm:p-9">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
              Built around the student experience
            </p>
            <p className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-blue-950">
              Your class.<br />Your questions.<br />Your people.
            </p>
            <div className="mt-7 border-t border-blue-200 pt-5">
              <p className="text-sm font-semibold text-blue-950">Where we’re headed</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Campus and class discussions, helpful resources, and study connections.
                These features are planned; this prototype starts with browsing sample channels.
              </p>
            </div>
          </aside>
        </section>

        <div className="border-t border-slate-200 py-10 sm:py-14">
          <ChannelBrowser />
        </div>
        <section aria-labelledby="my-posts-heading" className="space-y-6 border-t border-slate-200 py-10 sm:py-14">
          <div>
            <h2 id="my-posts-heading" className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
              My posts
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              Posts by the current user, newest first.
            </p>
          </div>
          <Suspense fallback={<PostsLoading />}>
            <MyPosts />
          </Suspense>
        </section>
      </main>

      <footer className="flex flex-col gap-4 border-t border-slate-200 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <p>CUNYVerse · A CUNY Tech Prep student project</p>
        <details className="sm:text-right">
          <summary className="cursor-pointer rounded px-1 py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700">
            Development details
          </summary>
          <div className="mt-3 space-y-2">
            <p>Signed in as <code>{student.email}</code></p>
            <a href="/api/health" className="inline-block rounded text-blue-700 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">
              Check health →
            </a>
          </div>
        </details>
      </footer>
    </div>
  );
}
