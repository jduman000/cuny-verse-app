import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStudent } from "@project/auth";
import ChannelDiscussion from "../../components/channel-discussion";
import CommunityShell, {
  CommunityGuide,
} from "../../components/community-shell";
import {
  findSampleChannel,
  sampleColleges,
} from "../../components/sample-channels";

type ChannelPageProps = { params: Promise<{ channelId: string }> };
export default async function ChannelPage({ params }: ChannelPageProps) {
  const student = await requireStudent();
  const { channelId } = await params;
  const channel = findSampleChannel(channelId);
  if (!channel) notFound();
  const college = sampleColleges.find((item) => item.id === channel.collegeId);
  if (!college) notFound();
  return (
    <CommunityShell name={student.name}>
      <main id="main-content" className="channel-page">
        <nav aria-label="Breadcrumb" className="breadcrumbs">
          <Link href="/">Back to channels</Link>
          <span aria-hidden="true">/</span>
          <span>{college.name}</span>
        </nav>
        <section className="channel-heading" aria-labelledby="channel-title">
          <div className="channel-icon" aria-hidden="true">
            #
          </div>
          <div>
            <p className="eyebrow">
              {college.name} <span className="course-tag">Sample channel</span>
            </p>
            <h1 id="channel-title">
              {channel.code} <span>— {channel.name}</span>
            </h1>
            <p>
              A space to ask questions, trade ideas, and learn together. This is
              a demo channel, not an official course listing.
            </p>
          </div>
        </section>
        <div className="discussion-grid">
          <section
            className="discussion-section"
            aria-labelledby="discussion-heading"
          >
            <div className="section-heading">
              <div>
                <p className="eyebrow">The conversation</p>
                <h2 id="discussion-heading">Discussion</h2>
                <p>
                  Questions, resources, and a little help from your classmates.
                  Newest posts first.
                </p>
              </div>
            </div>
            <ChannelDiscussion
              channelId={channelId}
              studentName={student.name}
            />
          </section>
          <CommunityGuide />
        </div>
      </main>
    </CommunityShell>
  );
}
