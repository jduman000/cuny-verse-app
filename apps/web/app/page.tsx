import { currentUserId } from "@project/auth";
import ChannelBrowser from "./components/channel-browser";

export const dynamic = "force-dynamic";

export default async function Home() {
  const userId = await currentUserId();

  return (
    <main className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold">CUNYVerse — Queens College</h1>
        <p className="text-sm text-neutral-500">
          Signed in as <code className="rounded bg-neutral-100 px-1">{userId}</code> 
        </p>
      </header>

      <ChannelBrowser />

      <a
        href="/api/health"
        className="text-blue-600 underline underline-offset-2 hover:text-blue-800"
      >
        Check health &rarr;
      </a>
    </main>
  );
}
