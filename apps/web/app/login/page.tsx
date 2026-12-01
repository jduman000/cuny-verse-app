import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentStudent } from "@project/auth";
import LoginForm from "./login-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in | CUNYVerse",
};

export default async function LoginPage() {
  // Already signed in: skip the form. The session is checked for real here,
  // so a stale cookie shows the form instead of looping.
  const student = await currentStudent();
  if (student) redirect(student.name.trim() ? "/" : "/welcome");

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <header className="border-b border-slate-200 py-6">
        <span className="text-xl font-extrabold tracking-tight text-blue-950">
          CUNY<span className="text-blue-700">Verse</span>
        </span>
      </header>

      <main className="grid items-start gap-10 py-14 sm:py-20 lg:grid-cols-[1.2fr_1fr]">
        <section aria-labelledby="welcome-heading">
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
            CUNYVerse is for CUNY students. Sign in with your CUNY Login email
            and we’ll send you a code. New here? The same steps create your account.
          </p>
        </section>

        <section aria-labelledby="sign-in-heading" className="rounded-3xl border border-blue-100 bg-blue-50 p-7 sm:p-9">
          <h2 id="sign-in-heading" className="text-2xl font-bold tracking-tight text-blue-950">
            Sign in or sign up
          </h2>
          <LoginForm />
        </section>
      </main>
    </div>
  );
}
