import { pageInfo } from "@/lib/seo";
import { JsonLd, PublicShell } from "@/components/PublicShell";

const page = pageInfo("Frequently Asked Questions", "Answers for first-time guests at The Summit Church.", "/faq");
export const metadata = page.metadata;
export const dynamic = "force-dynamic";

const FAQS = [
  {
    q: "What is the music like?",
    a: "Our music is led by a worship band that uses modern instruments (guitars, drums, bass, keyboards, piano, flutes, etc). We sing predominately contemporary worship and gospel songs. During our service, members of The Summit will bring their tithes and offerings to the altar as an act of worship. Once each month we celebrate communion, a symbolic remembrance of Christ’s death and forgiveness.",
  },
  {
    q: "Can I bring my infant into the service?",
    a: "While we have a well staffed nursery to care for your infant, we will allow you to do what you feel is best. Should you feel that your child is getting a little too restless in the service, feel free to move to the lobby area. You will still be able to see and hear everything going on in the service, while having the freedom to stand, sit or attend to your child as needed.",
  },
  {
    q: "What should I wear at The Summit services?",
    a: "That is completely up to you. We are a diverse congregation that dresses in diverse ways. While some men might wear a coat and tie, most don’t. While some women might wear a dress or skirt, many don’t. Some people feel more comfortable in jeans and a t-shirt. So come dressed as you like.",
  },
];

export default function FaqPage() {
  return (
    <PublicShell share={page.share}>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">Visit</p>
          <h1>Frequently asked questions</h1>
        </div>
      </section>
      <section className="section">
        <div className="wrap stack">
          {FAQS.map((item) => (
            <article className="panel" key={item.q}>
              <h2>{item.q}</h2>
              <p>{item.a}</p>
            </article>
          ))}
        </div>
      </section>
    </PublicShell>
  );
}
