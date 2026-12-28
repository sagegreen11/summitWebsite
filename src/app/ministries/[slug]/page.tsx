import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Paragraphs } from "@/components/Paragraphs";
import { PublicShell } from "@/components/PublicShell";
import { getMinistry } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const ministry = await getMinistry(slug);
  return { title: ministry?.name ?? "Ministry" };
}

export default async function MinistryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const ministry = await getMinistry(slug);
  if (!ministry || !ministry.published) notFound();
  const external = ministry.connect_url.startsWith("http") || ministry.connect_url.startsWith("mailto:");
  return (
    <PublicShell>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">Ministries</p>
          <h1>{ministry.name}</h1>
          <p>{ministry.summary}</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap split">
          <div className="frame">
            {ministry.image_url ? (
              <img src={ministry.image_url} alt="" />
            ) : (
              <div className="placeholder-art">Photo placeholder</div>
            )}
          </div>
          <div>
            <Paragraphs text={ministry.body} />
            <h2>Meeting information</h2>
            <p>{ministry.meeting_info || "Meeting information has not been published."}</p>
            <h2>Contact</h2>
            <p>{ministry.contact_info || "Contact information has not been published."}</p>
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
