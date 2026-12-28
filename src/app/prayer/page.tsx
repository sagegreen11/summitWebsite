import Link from "next/link";
import { Paragraphs } from "@/components/Paragraphs";
import { SlotPhoto } from "@/components/Photo";
import { PrayerForm } from "@/components/PrayerForm";
import { PublicShell } from "@/components/PublicShell";
import { getContent } from "@/lib/content";
import { pageInfo } from "@/lib/seo";

export const dynamic = "force-dynamic";
const page = pageInfo("Prayer", "Send a private prayer request to The Summit Church in Hackensack, NJ.", "/prayer");
export const metadata = page.metadata;

export default async function PrayerPage() {
  const content = await getContent();
  return (
    <PublicShell share={page.share}>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">Prayer</p>
          <h1>We would be honored to pray with you</h1>
          <p>{content.prayer_intro}</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap split top">
          <div className="stack">
            <div className="frame"><SlotPhoto content={content} name="img_prayer" /></div>
            <div>
              <h2>Prayer meeting</h2>
              <Paragraphs text={content.prayer_meeting} />
              <p><Link href="/events">See the calendar</Link></p>
              <p className="notice">
                Prayer requests are seen only by authorized church staff. They are never displayed on this website.
              </p>
            </div>
          </div>
          <PrayerForm siteKey={process.env.TURNSTILE_SITE_KEY} />
        </div>
      </section>
    </PublicShell>
  );
}
