import type { Metadata } from "next";
import Link from "next/link";
import { ChurchMap } from "@/components/ChurchMap";
import { Paragraphs } from "@/components/Paragraphs";
import { PublicShell } from "@/components/PublicShell";
import { CHURCH } from "@/lib/church";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Plan Your Visit",
  description: "Plan a visit to The Summit Church at 720 Summit Avenue, Hackensack, NJ.",
};

export default async function VisitPage() {
  const content = await getContent();
  return (
    <PublicShell>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">Plan Your Visit</p>
          <h1>Join us this Sunday</h1>
          <p>{CHURCH.sunday} at {CHURCH.address}.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap split">
          <div>
            <h2>Service times</h2>
            <p>{CHURCH.sunday}</p>
            <p>{CHURCH.communion}</p>
            <p>{CHURCH.prayerMeeting}</p>
            <p>{CHURCH.bibleStudy}</p>
            <h2>Contact</h2>
            <p>
              <a href={CHURCH.phoneHref}>{CHURCH.phone}</a>
              <br />
              <a href={`mailto:${CHURCH.email}`}>{CHURCH.email}</a>
            </p>
            <a className="btn" href={CHURCH.directionsUrl}>Get Directions</a>
          </div>
          <ChurchMap />
        </div>
      </section>
      <section className="section section-stone">
        <div className="wrap">
          <h2>What to expect</h2>
          <Paragraphs text={content.visit_expect} />
          <p>
            <Link href="/faq">Frequently asked questions</Link>
            {" · "}
            <Link href="/next-steps">Next steps</Link>
          </p>
        </div>
      </section>
    </PublicShell>
  );
}
