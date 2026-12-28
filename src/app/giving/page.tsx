import { Paragraphs } from "@/components/Paragraphs";
import { SlotPhoto } from "@/components/Photo";
import { PublicShell } from "@/components/PublicShell";
import { CHURCH } from "@/lib/church";
import { getContent } from "@/lib/content";
import { pageInfo } from "@/lib/seo";

export const dynamic = "force-dynamic";
const page = pageInfo("Giving", "Give online to The Summit Church in Hackensack, NJ through Pushpay.", "/giving");
export const metadata = page.metadata;

export default async function GivingPage() {
  const content = await getContent();
  return (
    <PublicShell share={page.share}>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">Giving</p>
          <h1>Give online</h1>
          <p>{content.giving_intro}</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap split reverse top">
          <div>
            <Paragraphs text={content.giving_body} />
            <p>
              <a className="btn" href={CHURCH.givingUrl} target="_blank" rel="noreferrer">Give through Pushpay</a>
            </p>
            <p className="caption">You will complete your gift securely on Pushpay. This website does not collect card information.</p>
          </div>
          <div className="frame offset-frame"><SlotPhoto content={content} name="img_giving" /></div>
        </div>
      </section>
    </PublicShell>
  );
}
