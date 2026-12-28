import type { Metadata } from "next";
import { MediaLibrary } from "@/components/MediaLibrary";
import { PublicShell } from "@/components/PublicShell";
import { CHURCH } from "@/lib/church";
import { getContent, getMedia } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Media",
  description: "Sermons, videos, and messages from The Summit Church.",
};

export default async function MediaPage() {
  const [content, media] = await Promise.all([getContent(), getMedia(true)]);
  return (
    <PublicShell>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">Media</p>
          <h1>Messages and sermons</h1>
          <p>{content.media_note}</p>
          <p>
            <a className="btn" href={CHURCH.youtubeChannel}>YouTube channel</a>
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <MediaLibrary items={media} />
        </div>
      </section>
    </PublicShell>
  );
}
