import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";
import { VolunteerForm } from "@/components/VolunteerForm";
import { CHURCH } from "@/lib/church";
import { getContent, getOpportunities } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Serve",
  description: "Volunteer interest at The Summit Church.",
};

export default async function ServePage() {
  const [content, opportunities] = await Promise.all([
    getContent(),
    getOpportunities(true),
  ]);
  return (
    <PublicShell>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">Serve</p>
          <h1>Serve with us</h1>
          <p>{content.serve_intro}</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2>Opportunities</h2>
          {opportunities.length === 0 ? (
            <p className="notice">
              No volunteer openings are published yet. The church website does not currently list confirmed open positions. Administrators can add opportunities in the CMS.
            </p>
          ) : (
            <div className="media-grid">
              {opportunities.map((item) => (
                <article className="panel" key={item.id}>
                  {item.image_url ? <img src={item.image_url} alt="" /> : <div className="placeholder-art">Photo placeholder</div>}
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
      <section className="section section-aqua">
        <div className="wrap split">
          <div>
            <h2>Volunteer interest form</h2>
            <p>
              Questions: <a href={CHURCH.phoneHref}>{CHURCH.phone}</a> or{" "}
              <a href={`mailto:${CHURCH.email}`}>{CHURCH.email}</a>
            </p>
          </div>
          <VolunteerForm />
        </div>
      </section>
    </PublicShell>
  );
}
