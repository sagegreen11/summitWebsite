import type { Metadata } from "next";
import { Paragraphs } from "@/components/Paragraphs";
import { PublicShell } from "@/components/PublicShell";
import { CHURCH } from "@/lib/church";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Giving",
  description: "Give to The Summit Church through the church's Pushpay page.",
};

export default async function GivingPage() {
  const content = await getContent();
  return (
    <PublicShell>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">Giving</p>
          <h1>Give online</h1>
          <p>{content.giving_intro}</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <Paragraphs text={content.giving_body} />
          <p>
            <a className="btn" href={CHURCH.givingUrl} target="_blank" rel="noreferrer">
              Give through Pushpay
            </a>
          </p>
          <p className="caption">You will leave this website and complete giving on Pushpay. No card information is collected here.</p>
        </div>
      </section>
    </PublicShell>
  );
}
