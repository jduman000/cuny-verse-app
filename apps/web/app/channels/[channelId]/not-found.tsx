import Link from "next/link";

export default function ChannelNotFound() {
  return (
    <main className="mx-auto max-w-2xl space-y-5 px-5 py-16 sm:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-blue-950">Channel not found</h1>
      <p className="text-slate-600">This sample channel isn’t available.</p>
      <Link href="/" className="inline-block rounded-lg bg-blue-700 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700">
        Back to channels
      </Link>
    </main>
  );
}
