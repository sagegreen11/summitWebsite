import { pageInfo } from "@/lib/seo";
import { SlotPhoto } from "@/components/Photo";
import { getContent } from "@/lib/content";
import { PublicShell } from "@/components/PublicShell";
import { CHURCH } from "@/lib/church";

const page = pageInfo("Next Steps", "Follow Jesus, baptism, and membership at The Summit Church.", "/next-steps");
export const metadata = page.metadata;

export const dynamic = "force-dynamic";

export default async function NextStepsPage() {
  const content = await getContent();
  return (
    <PublicShell share={page.share}>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">Next Steps</p>
          <h1>Grow with us</h1>
        </div>
      </section>
      <section className="section">
        <div className="wrap stack">
          <article className="panel">
            <h2>Become a follower of Jesus</h2>
            <p>
              Life is too short to not know what your purpose is on this planet. You can discover a personal connection with God who loves you and has a design for your life. The Bible tells us that it is simple to establish that connection with God: if you confess with your mouth that Jesus is Lord and believe in your heart that God raised him from the dead, you will be saved.
            </p>
            <p>
              If you have questions, contact the church at {CHURCH.phone} or {CHURCH.email}.
            </p>
          </article>
          <article className="panel split">
            <div>
              <h2>Get baptized</h2>
              <p>
                Water baptism is a symbolic act of a new relationship with Jesus. Baptism doesn’t make you a member of God’s family. It shows you are part of God’s family. If you have made a decision to follow Jesus, the church encourages you to speak with a pastor or email {CHURCH.adminEmail}.
              </p>
            </div>
            <div className="frame">
              <SlotPhoto content={content} name="img_baptism" />
            </div>
          </article>
          <article className="panel">
            <h2>Become a member</h2>
            <p>
              A member is someone who is an active participant of The Summit Church and is committed to joining together with other Christ followers. Membership includes a 3 hour orientation class covering the church, mission, vision, values, statement of faith, structure, and getting involved. To become a member, email the church administrator at {CHURCH.adminEmail}.
            </p>
          </article>
        </div>
      </section>
    </PublicShell>
  );
}
