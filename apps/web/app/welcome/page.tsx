import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentStudent } from "@project/auth";
import WelcomeForm from "./welcome-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Welcome | CUNYVerse",
};

// First sign-up only: a signed-in student without a name lands here.
export default async function WelcomePage() {
  const student = await currentStudent();
  if (!student) redirect("/login");
  if (student.name.trim()) redirect("/");

  return (
    <div className="mx-auto max-w-xl px-5 sm:px-8">
      <header className="border-b border-slate-200 py-6">
        <span className="text-xl font-extrabold tracking-tight text-blue-950">
          CUNY<span className="text-blue-700">Verse</span>
        </span>
      </header>

      <main className="py-14 sm:py-20">
        <h1 className="text-3xl font-bold tracking-tight text-blue-950 sm:text-4xl">
          Welcome to CUNYVerse
        </h1>
        <p className="mt-4 text-slate-600">
          You’re verified as <strong className="break-all text-slate-800">{student.email}</strong>.
          What should other students call you?
        </p>
        <WelcomeForm />
      </main>
    </div>
  );
}
