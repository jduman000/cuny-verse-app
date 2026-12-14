import Link from "next/link";
import SignOutButton from "./sign-out-button";

export function Avatar({
  name,
  small = false,
}: {
  name: string;
  small?: boolean;
}) {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("") || "?";
  return (
    <span
      aria-hidden="true"
      className={`avatar ${small ? "avatar-small" : ""}`}
    >
      {name === "Anonymous" ? "?" : initials}
    </span>
  );
}

export function Brand() {
  return (
    <Link href="/" className="brand">
      <span className="brand-mark" aria-hidden="true">
        cv<span>•</span>
      </span>
      <span>
        CUNY<span className="brand-accent">Verse</span>
      </span>
    </Link>
  );
}

export default function CommunityShell({
  name,
  children,
}: {
  name: string;
  children: React.ReactNode;
}) {
  return (
    <div className="community-app">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="app-header">
        <div className="header-inner">
          <Brand />
          <nav aria-label="Main navigation" className="main-nav">
            <Link href="/#channels">Explore channels</Link>
            <Link href="/#my-posts">My posts</Link>
          </nav>
          <div className="account-menu">
            <Avatar name={name} small />
            <span className="account-name">{name}</span>
            <SignOutButton />
          </div>
        </div>
      </header>
      <div className="app-body">{children}</div>
      <footer className="app-footer">
        <Brand />
        <p>Many campuses. One community.</p>
        <span>A CUNY Tech Prep student project · Prototype</span>
      </footer>
    </div>
  );
}

export function CommunityGuide() {
  return (
    <aside className="community-guide">
      <span className="eyebrow">A little community spirit</span>
      <h2>Good conversations start here.</h2>
      <ul>
        <li>
          <strong>Ask away.</strong>
          <span>No question is too small.</span>
        </li>
        <li>
          <strong>Help someone out.</strong>
          <span>Share an explanation or a useful resource.</span>
        </li>
        <li>
          <strong>Keep it kind.</strong>
          <span>Respect classmates and protect personal information.</span>
        </li>
      </ul>
      <p>
        Class spaces are examples for this prototype, not an official course
        directory.
      </p>
    </aside>
  );
}
