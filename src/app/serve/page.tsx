import { Paragraphs } from "@/components/Paragraphs";
import { Photo, SlotPhoto } from "@/components/Photo";
import { PublicShell } from "@/components/PublicShell";
import { VolunteerForm } from "@/components/VolunteerForm";
import { CHURCH } from "@/lib/church";
import { getContent, getOpportunities } from "@/lib/content";
import { pageInfo } from "@/lib/seo";

export const dynamic = "force-dynamic";
const page = pageInfo("Serve", "Find ways to serve and volunteer at The Summit Church in Hackensack, NJ.", "/serve");
export const metadata = page.metadata;

export default async function ServePage() {
  const [content, opportunities] = await Promise.all([getContent(), getOpportunities(true)]);
  return (
    <PublicShell share={page.share}>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">Serve</p>
          <h1>Serve with us</h1>
          <p>{content.serve_intro}</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="split">
            <div>
              <h2>What happens next</h2>
              <Paragraphs text={content.serve_next_steps} />
              <p>
                Questions? Call <a href={CHURCH.phoneHref}>{CHURCH.phone}</a> or email{" "}
                <a href={`mailto:${CHURCH.email}`}>{CHURCH.email}</a>.
              </p>
            </div>
            <div className="frame offset-frame"><SlotPhoto content={content} name="img_serve" /></div>
          </div>
          {opportunities.length ? (
            <div className="spaced">
              <h2>Opportunities</h2>
              <div className="media-grid">
                {opportunities.map((item) => (
                  <article className="panel" key={item.id}>
                    <div className="thumb"><Photo src={item.image_url} alt={item.title} /></div>
                    <h3>{item.title}</h3>
                    <p className="prewrap">{item.description}</p>
                  </article>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>
      <section className="section section-aqua">
        <div className="wrap split top">
          <div>
            <h2>Volunteer interest form</h2>
            <p>Tell us a little about yourself and how you would like to help.</p>
          </div>
          <VolunteerForm siteKey={process.env.TURNSTILE_SITE_KEY} opportunities={opportunities.map((o) => o.title)} />
        </div>
      </section>
    </PublicShell>
  );
}
