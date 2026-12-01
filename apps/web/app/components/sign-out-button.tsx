"use client";

import { useState } from "react";
import { authClient } from "../../lib/auth-client";

export default function SignOutButton() {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function signOut() {
    setPending(true);
    setFailed(false);
    const { error } = await authClient.signOut();
    if (error) {
      setPending(false);
      setFailed(true);
      return;
    }
    window.location.assign("/login");
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={signOut}
        disabled={pending}
        className="rounded text-sm font-semibold text-blue-700 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 disabled:text-slate-400"
      >
        {pending ? "Signing out…" : "Sign out"}
      </button>
      {failed && (
        <span role="alert" className="text-xs text-red-800">
          Sign-out failed. Try again.
        </span>
      )}
    </span>
  );
}
