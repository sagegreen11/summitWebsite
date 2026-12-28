import type { Metadata } from "next";
import { PrayerForm } from "@/components/PrayerForm";
import { PublicShell } from "@/components/PublicShell";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Prayer",
  description: "Send a private prayer request to The Summit Church.",
};

export default async function PrayerPage() {
  const content = await getContent();
  return (
    <PublicShell>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">Prayer</p>
          <h1>We would be honored to pray with you</h1>
          <p>{content.prayer_intro}</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap split">
          <div>
            <h2>Prayer meeting</h2>
            <p>{content.prayer_meeting}</p>
            <p className="notice">
              Prayer requests are saved for authorized administrators only. They are not displayed on the public website.
            </p>
          </div>
          <PrayerForm />
        </div>
      </section>
    </PublicShell>
  );
}
