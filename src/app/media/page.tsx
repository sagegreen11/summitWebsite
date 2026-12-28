import { MediaCard, MediaLibrary } from "@/components/MediaLibrary";
import { slot } from "@/components/Photo";
import { PublicShell } from "@/components/PublicShell";
import { CHURCH } from "@/lib/church";
import { getContent, getMediaFacets, getMediaItem, searchMedia } from "@/lib/content";
import { pageInfo } from "@/lib/seo";

export const dynamic = "force-dynamic";
const page = pageInfo("Media", "Watch sermons and videos and listen to messages from The Summit Church in Hackensack, NJ.", "/media");
export const metadata = page.metadata;

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ watch?: string }> }) {
  const { watch } = await searchParams;
  const [content, initial, facets, featured] = await Promise.all([
    getContent(),
    searchMedia({}),
    getMediaFacets(),
    watch ? getMediaItem(watch) : Promise.resolve(null),
  ]);
  const audioImage = slot(content, "img_media_audio").src;
  return (
    <PublicShell share={page.share}>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">Media</p>
          <h1>Messages and sermons</h1>
          <p>{content.media_intro}</p>
          <div className="hero-actions">
            <a className="btn" href={CHURCH.youtubeChannel}>YouTube channel</a>
            <a className="btn btn-ghost" href={CHURCH.youtubeStreams}>Live streams</a>
          </div>
        </div>
      </section>
      {featured ? (
        <section className="section section-aqua">
          <div className="wrap featured-media"><MediaCard item={featured} audioImage={audioImage} /></div>
        </section>
      ) : null}
      <section className="section">
        <div className="wrap">
          <MediaLibrary initial={initial} facets={facets} audioImage={audioImage} />
        </div>
      </section>
    </PublicShell>
  );
}
