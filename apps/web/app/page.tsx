import { Suspense } from "react";
import { requireStudent } from "@project/auth";
import ChannelBrowser from "./components/channel-browser";
import MyPosts, { PostsLoading } from "./components/my-posts";
import CommunityShell, { CommunityGuide } from "./components/community-shell";

export const dynamic = "force-dynamic";

export default async function Home() {
  const student = await requireStudent();
  return (
    <CommunityShell name={student.name}>
      <main id="main-content">
        <section className="welcome-banner" aria-labelledby="welcome-heading">
          <div className="welcome-copy">
            <p className="eyebrow">Your CUNY community</p>
            <h1 id="welcome-heading">
              A familiar face.
              <br />A fresh perspective.
            </h1>
            <p>
              Welcome, {student.name}. Find classmates, ask a question, and make
              college a little more connected.
            </p>
            <a href="#channels" className="button-light">
              Find your conversation
            </a>
          </div>
          <div className="welcome-art" aria-hidden="true">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="art-note note-one">
              <span className="note-icon">#</span>
              <strong>Your class.</strong>
              <span>A place to figure it out together.</span>
            </div>
            <div className="art-note note-two">
              <span className="note-icon">✦</span>
              <strong>Your people.</strong>
              <span>Different campuses. Shared experiences.</span>
            </div>
            <span className="art-spark">✳</span>
          </div>
        </section>
        <div className="home-grid">
          <div className="min-w-0">
            <div id="channels" className="anchor-section">
              <ChannelBrowser />
            </div>
            <section
              id="my-posts"
              aria-labelledby="my-posts-heading"
              className="posts-section anchor-section"
            >
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Your contributions</p>
                  <h2 id="my-posts-heading">My posts</h2>
                  <p>The questions and ideas you’ve shared, newest first.</p>
                </div>
              </div>
              <Suspense fallback={<PostsLoading />}>
                <MyPosts />
              </Suspense>
            </section>
          </div>
          <div className="home-sidebar">
            <section className="how-it-works">
              <span className="eyebrow">Make yourself at home</span>
              <h2>
                From a question
                <br />
                to a connection.
              </h2>
              <ol>
                <li>Find a class channel</li>
                <li>Join the conversation</li>
                <li>Share a question or help a classmate</li>
              </ol>
              <a href="#channels" className="text-link">
                Browse class channels
              </a>
            </section>
            <CommunityGuide />
          </div>
        </div>
      </main>
      <details className="development-details">
        <summary>Development details</summary>
        <p>
          Signed in as <code>{student.email}</code>
        </p>
        <a href="/api/health">Check health</a>
      </details>
    </CommunityShell>
  );
}
