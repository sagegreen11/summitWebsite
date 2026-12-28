import type { Metadata } from "next";
import Link from "next/link";
import { Paragraphs } from "@/components/Paragraphs";
import { PublicShell } from "@/components/PublicShell";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "About Us",
  description: "Mission, beliefs, leadership, and what to expect at The Summit Church in Hackensack, NJ.",
};

export default async function AboutPage() {
  const content = await getContent();
  return (
    <PublicShell>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">About Us</p>
          <h1>A community growing in faith</h1>
          <p>{content.about_intro}</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap split">
          <div>
            <h2>Mission</h2>
            <p>{content.mission}</p>
            <h2>Vision</h2>
            <p>{content.vision}</p>
          </div>
          <div className="frame">
            <img src="/images/gallery-core.jpg" alt="Worship gathering connected with The Summit Church" />
          </div>
        </div>
      </section>
      <section className="section section-aqua">
        <div className="wrap">
          <h2>History</h2>
          <Paragraphs text={content.history} />
        </div>
      </section>
      <section className="section">
        <div className="wrap split reverse">
          <div className="frame offset-frame">
            <img src="/images/pastor-duwain.jpg" alt="Pastor Duwain Robinson" />
          </div>
          <div>
            <p className="kicker">Leadership</p>
            <h2>Pastor Duwain and Rhonda Robinson</h2>
            <Paragraphs text={content.pastor_bio} />
            <p className="notice">{content.leadership_note}</p>
          </div>
        </div>
      </section>
      <section className="section section-stone">
        <div className="wrap">
          <h2>What we believe</h2>
          <p>The church publishes its statements of faith on the current website.</p>
          <Link className="btn" href="/about/beliefs">Read the statements of faith</Link>
        </div>
      </section>
      <section className="section">
        <div className="wrap split">
          <div>
            <h2>What to expect</h2>
            <Paragraphs text={content.visit_expect} />
            <Link className="btn btn-outline" href="/visit">Plan Your Visit</Link>
          </div>
          <div className="frame">
            <img src="/images/baptism.jpg" alt="A baptism at The Summit Church" />
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
