import type { Metadata } from "next";
import { Paragraphs } from "@/components/Paragraphs";
import { PublicShell } from "@/components/PublicShell";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Statements of Faith",
  description: "Statements of faith published by The Summit Church.",
};

export default async function BeliefsPage() {
  const content = await getContent();
  return (
    <PublicShell>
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
