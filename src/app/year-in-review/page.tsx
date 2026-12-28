import Link from "next/link";
import { MemoryGrid } from "@/components/Photo";
import { PublicShell } from "@/components/PublicShell";
import { getContent, getGalleries } from "@/lib/content";
import { pageInfo } from "@/lib/seo";

export const dynamic = "force-dynamic";
const page = pageInfo("Year in Review", "Photo memories from The Summit Church, organized by year.", "/year-in-review");
export const metadata = page.metadata;

export default async function YearInReviewPage({ searchParams }: { searchParams: Promise<{ year?: string }> }) {
  const { year } = await searchParams;
  const [content, galleries] = await Promise.all([getContent(), getGalleries(true)]);
  const selected = galleries.find((g) => String(g.year) === year) ?? galleries[0];
  return (
    <PublicShell share={page.share}>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">Memories</p>
          <h1>A Year in Review</h1>
          <p>{content.year_intro}</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <nav className="view-switch year-switch" aria-label="Years">
            {galleries.map((g) => (
              <Link key={g.id} className={`btn ${g.id === selected?.id ? "btn-teal" : "btn-outline"}`} aria-current={g.id === selected?.id ? "page" : undefined} href={`/year-in-review?year=${g.year}`}>
                {g.year}
              </Link>
            ))}
          </nav>
          {selected ? (
            <>
              <h2>{selected.title}</h2>
              <MemoryGrid photos={selected.photos.filter((photo) => photo.image_url)} year={selected.year} />
            </>
          ) : (
            <p>Check back soon for memories from our church family.</p>
          )}
        </div>
      </section>
    </PublicShell>
  );
}
