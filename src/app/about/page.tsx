import Link from "next/link";
import { lines, Paragraphs } from "@/components/Paragraphs";
import { SlotPhoto } from "@/components/Photo";
import { PublicShell } from "@/components/PublicShell";
import { getContent } from "@/lib/content";
import { pageInfo } from "@/lib/seo";

export const dynamic = "force-dynamic";
const page = pageInfo("About Us", "Mission, beliefs, leadership, and what to expect at The Summit Church in Hackensack, NJ.", "/about");
export const metadata = page.metadata;

export default async function AboutPage() {
  const content = await getContent();
  const leaders = lines(content.leadership).map((l) => l.split("|").map((p) => p.trim()));
  const belief = content.beliefs?.split(/\n\s*\n/)[0];
  return (
    <PublicShell share={page.share}>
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
            <Paragraphs text={content.mission} />
            <h2>Vision</h2>
            <Paragraphs text={content.vision} />
          </div>
          <div className="frame"><SlotPhoto content={content} name="img_about_mission" /></div>
        </div>
      </section>
      <section className="section section-aqua">
        <div className="wrap split">
          <div className="frame offset-frame narrow-frame"><SlotPhoto content={content} name="img_about_history" /></div>
          <div>
            <h2>Our story</h2>
            <Paragraphs text={content.history} />
            <h2>Worship and gatherings</h2>
            <ul className="plain-list">
              {lines(content.service_times).map((l) => <li key={l}>{l}</li>)}
            </ul>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap split top">
          <div className="frame offset-frame"><SlotPhoto content={content} name="img_about_pastor" /></div>
          <div>
            <p className="kicker">Leadership</p>
            <h2>Pastor Duwain and Rhonda Robinson</h2>
            <Paragraphs text={content.pastor_bio} />
            {leaders.length ? (
              <>
                <h3>Leadership and staff</h3>
                <ul className="plain-list">
                  {leaders.map(([name, role]) => <li key={name}><strong>{name}</strong>{role ? ` · ${role}` : ""}</li>)}
                </ul>
              </>
            ) : null}
          </div>
        </div>
      </section>
      <section className="section section-stone">
        <div className="wrap narrow">
          <h2>What we believe</h2>
          {belief ? <p>{belief}</p> : null}
          <Link className="btn" href="/about/beliefs">Read the statements of faith</Link>
        </div>
      </section>
      <section className="section">
        <div className="wrap split top">
          <div>
            <h2>What to expect</h2>
            <Paragraphs text={content.visit_expect} />
            <Link className="btn btn-outline" href="/visit">Plan Your Visit</Link>
          </div>
          <div className="frame"><SlotPhoto content={content} name="img_about_expect" /></div>
        </div>
      </section>
    </PublicShell>
  );
}
