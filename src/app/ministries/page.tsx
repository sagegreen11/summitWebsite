import { pageInfo } from "@/lib/seo";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { PublicShell } from "@/components/PublicShell";
import { getPublishedMinistries } from "@/lib/content";

export const dynamic = "force-dynamic";
const page = pageInfo("Ministries", "Ministries at The Summit Church in Hackensack, NJ.", "/ministries");
export const metadata = page.metadata;

export default async function MinistriesPage() {
  const ministries = await getPublishedMinistries();
  return (
    <PublicShell share={page.share}>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">Connect</p>
          <h1>Ministries</h1>
          <p>Find a place to connect, grow, and belong at The Summit Church.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap media-grid">
          {ministries.map((ministry) => (
            <article className="panel ministry-card" key={ministry.id}>
              <div className="frame">
                <Photo src={ministry.image_url} alt={ministry.name} />
              </div>
              <h2>{ministry.name}</h2>
              <p>{ministry.summary}</p>
              <Link href={`/ministries/${ministry.slug}`}>Learn more</Link>
            </article>
          ))}
        </div>
      </section>
    </PublicShell>
  );
}
