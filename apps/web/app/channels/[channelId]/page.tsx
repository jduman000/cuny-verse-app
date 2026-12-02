import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStudent } from "@project/auth";
import ChannelDiscussion from "../../components/channel-discussion";
import { findSampleChannel, sampleColleges } from "../../components/sample-channels";

type ChannelPageProps = {
  params: Promise<{ channelId: string }>;
};

export default async function ChannelPage({ params }: ChannelPageProps) {
  const student = await requireStudent();

  // Next.js supplies the dynamic part of the URL through params.
  const { channelId } = await params;
  const channel = findSampleChannel(channelId);
  if (!channel) notFound();

  const college = sampleColleges.find((item) => item.id === channel.collegeId);
  if (!college) notFound();

  return (
    <div className="mx-auto max-w-4xl px-5 sm:px-8">
      <header className="border-b border-slate-200 py-6">
        <Link href="/" className="rounded text-xl font-extrabold tracking-tight text-blue-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700">
          CUNY<span className="text-blue-700">Verse</span>
        </Link>
      </header>

      <main className="space-y-8 py-10 sm:py-14">
        <Link href="/" className="inline-block rounded text-sm font-semibold text-blue-700 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700">
          ← Back to channels
        </Link>

        <section aria-labelledby="channel-title" className="space-y-4">
          <p className="text-sm font-semibold text-slate-600">{college.name}</p>
          <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
            Sample channel
          </span>
          <h1 id="channel-title" className="break-words text-3xl font-bold leading-tight tracking-tight text-blue-950 sm:text-4xl">
            {channel.code} — {channel.name}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
            This sample course does not confirm that a live class is offered;
            use its discussion to share questions with other CUNYVerse students.
          </p>
        </section>

        <section aria-labelledby="discussion-heading" className="space-y-5 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-8">
          <div>
            <h2 id="discussion-heading" className="text-xl font-semibold text-blue-950">
              Discussion
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
              Ask questions and share resources with classmates. Newest posts first.
            </p>
          </div>
          <ChannelDiscussion channelId={channelId} studentName={student.name} />
        </section>
      </main>
    </div>
  );
}
