import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";
import { getContent, getGalleries } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Year in Review",
  description: "Photo memories from The Summit Church, organized by year.",
};

export default async function YearInReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  const { year } = await searchParams;
  const [content, galleries] = await Promise.all([getContent(), getGalleries(true)]);
  const years = galleries.map((gallery) => gallery.year);
  const selected = galleries.find((gallery) => String(gallery.year) === year) ?? galleries[0];

  return (
    <PublicShell>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">Memories</p>
          <h1>A Year in Review</h1>
          <p>{content.year_intro}</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="view-switch" style={{ marginBottom: "1.2rem" }}>
            {years.map((item) => (
              <a key={item} className="btn btn-outline" href={`/year-in-review?year=${item}`}>
                {item}
              </a>
            ))}
          </div>
          {selected ? (
            <>
              <h2>{selected.title}</h2>
              <div className="memory-grid">
                {selected.photos.map((photo) => (
                  <figure className="memory-card frame" key={photo.id}>
                    {photo.image_url ? (
                      <img src={photo.image_url} alt={photo.caption || "Church memory"} />
                    ) : (
                      <div className="placeholder-art">Photograph placeholder</div>
                    )}
                    <figcaption className="caption">
                      {photo.caption}
                      {photo.taken_on ? ` · ${String(photo.taken_on).slice(0, 10)}` : ""}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </>
          ) : (
            <p>No published galleries yet.</p>
          )}
        </div>
      </section>
    </PublicShell>
  );
}
