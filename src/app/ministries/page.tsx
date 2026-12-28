import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";
import { getPublishedMinistries } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Ministries",
  description: "Ministries at The Summit Church in Hackensack, NJ.",
};

export default async function MinistriesPage() {
  const ministries = await getPublishedMinistries();
  return (
    <PublicShell>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">Connect</p>
          <h1>Ministries</h1>
          <p>Published ministries from The Summit Church.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap media-grid">
          {ministries.map((ministry) => (
            <article className="panel" key={ministry.id}>
              <div className="frame">
                {ministry.image_url ? (
                  <img src={ministry.image_url} alt="" />
                ) : (
                  <div className="placeholder-art">Photo placeholder</div>
                )}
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
