import { pageInfo } from "@/lib/seo";
import { Paragraphs } from "@/components/Paragraphs";
import { PublicShell } from "@/components/PublicShell";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";
const page = pageInfo("Statements of Faith", "Statements of faith published by The Summit Church.", "/about/beliefs");
export const metadata = page.metadata;

export default async function BeliefsPage() {
  const content = await getContent();
  return (
    <PublicShell share={page.share}>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">About Us</p>
          <h1>Statements of Faith</h1>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <Paragraphs text={content.beliefs} />
        </div>
      </section>
    </PublicShell>
  );
}
