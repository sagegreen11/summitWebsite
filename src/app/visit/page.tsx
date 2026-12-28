import Link from "next/link";
import { ChurchMap } from "@/components/ChurchMap";
import { lines, Paragraphs } from "@/components/Paragraphs";
import { SlotPhoto } from "@/components/Photo";
import { PublicShell } from "@/components/PublicShell";
import { CHURCH } from "@/lib/church";
import { getContent } from "@/lib/content";
import { pageInfo } from "@/lib/seo";

export const dynamic = "force-dynamic";
const page = pageInfo("Plan Your Visit", "Plan a visit to The Summit Church at 720 Summit Avenue, Hackensack, NJ. Sunday worship begins at 10:00 AM.", "/visit");
export const metadata = page.metadata;

export default async function VisitPage() {
  const content = await getContent();
  return (
    <PublicShell share={page.share}>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">Plan Your Visit</p>
          <h1>Join us this Sunday</h1>
          <p>{CHURCH.sunday} at {CHURCH.address}.</p>
          <div className="hero-actions">
            <a className="btn" href={CHURCH.directionsUrl} target="_blank" rel="noreferrer">Get Directions</a>
            <a className="btn btn-ghost" href={`mailto:${CHURCH.email}?subject=Planning%20a%20visit`}>Let us know you&apos;re coming</a>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap split">
          <div>
            <h2>Service times</h2>
            <ul className="plain-list">
              {lines(content.service_times).map((l) => <li key={l}>{l}</li>)}
            </ul>
            <h2>Find us</h2>
            <p>{CHURCH.addressLine}<br />{CHURCH.cityLine}</p>
            <p>
              <a href={CHURCH.phoneHref}>{CHURCH.phone}</a>
              <br />
              <a href={`mailto:${CHURCH.email}`}>{CHURCH.email}</a>
            </p>
            <a className="btn" href={CHURCH.directionsUrl} target="_blank" rel="noreferrer">Get Directions</a>
          </div>
          <ChurchMap />
        </div>
      </section>
      <section className="section section-stone">
        <div className="wrap split top">
          <div className="frame offset-frame"><SlotPhoto content={content} name="img_visit" /></div>
          <div>
            <h2>What to expect</h2>
            <Paragraphs text={content.visit_expect} />
            <div className="hero-actions">
              <Link className="btn btn-outline" href="/ministries/summit-kids">Summit Kids</Link>
              <Link className="btn btn-outline" href="/faq">Frequently asked questions</Link>
              <Link className="btn btn-outline" href="/next-steps">Next steps</Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
