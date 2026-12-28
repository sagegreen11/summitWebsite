import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Paragraphs } from "@/components/Paragraphs";
import { Photo } from "@/components/Photo";
import { PublicShell } from "@/components/PublicShell";
import { getMinistry } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const ministry = await getMinistry(slug);
  if (!ministry?.published) return { title: "Ministry" };
  return pageMeta(ministry.name, ministry.summary || `${ministry.name} at The Summit Church in Hackensack, NJ.`, `/ministries/${slug}`);
}

export default async function MinistryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ministry = await getMinistry(slug);
  if (!ministry || !ministry.published) notFound();
  const external = /^(https?:|mailto:|tel:)/.test(ministry.connect_url);
  const share = {
    title: `${ministry.name} | The Summit Church`,
    description: ministry.summary,
    path: `/ministries/${slug}`,
    image: ministry.image_url || undefined,
  };
  return (
    <PublicShell share={share}>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker"><Link href="/ministries">Ministries</Link></p>
          <h1>{ministry.name}</h1>
          <p>{ministry.summary}</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap split top">
          <div className="frame offset-frame"><Photo src={ministry.image_url} alt={ministry.name} /></div>
          <div>
            <Paragraphs text={ministry.body} />
            {ministry.meeting_info ? (
              <>
                <h2>Meeting information</h2>
                <p className="prewrap">{ministry.meeting_info}</p>
              </>
            ) : null}
            {ministry.contact_info ? (
              <>
                <h2>Contact</h2>
                <p className="prewrap">{ministry.contact_info}</p>
              </>
            ) : null}
            {external ? (
              <a className="btn" href={ministry.connect_url}>{ministry.connect_label}</a>
            ) : (
              <Link className="btn" href={ministry.connect_url || "/visit"}>{ministry.connect_label}</Link>
            )}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
