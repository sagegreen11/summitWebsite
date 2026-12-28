import Link from "next/link";
import { ChurchMap } from "@/components/ChurchMap";
import { PublicShell } from "@/components/PublicShell";
import { CHURCH } from "@/lib/church";
import {
  getContent,
  getGalleries,
  getMedia,
  getPublishedMinistries,
  getUpcomingEvents,
} from "@/lib/content";
import { formatEventTime, formatShortDate } from "@/lib/events";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [content, events, ministries, galleries, media] = await Promise.all([
    getContent(),
    getUpcomingEvents(4),
    getPublishedMinistries(),
    getGalleries(true),
    getMedia(true),
  ]);
  const latestVideo = media.find((item) => item.youtube_id);
  const gallery = galleries[0];

  return (
    <PublicShell>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="kicker">The Summit Church · Hackensack, NJ</p>
            <h1>{content.hero_headline}</h1>
            <p>{content.hero_welcome}</p>
            <div className="hero-actions">
              <Link className="btn" href="/visit">Plan Your Visit</Link>
              <a className="btn btn-ghost" href={CHURCH.youtubeStreams}>Watch Online</a>
            </div>
          </div>
          <div className="frame hero-photo">
            <img src="/images/church-gathering.jpg" alt="People gathered at The Summit Church" />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap split">
          <div className="frame offset-frame">
            <img src="/images/pastor-duwain.jpg" alt="Pastor Duwain Robinson" />
          </div>
          <div>
            <p className="kicker">Welcome</p>
            <h2>{content.welcome_title}</h2>
            <p>{content.welcome_body}</p>
            <Link className="btn btn-outline" href="/about">About Us</Link>
          </div>
        </div>
      </section>

      <section className="section section-aqua">
        <div className="wrap">
          <p className="kicker">Calendar</p>
          <h2>Upcoming events</h2>
          <div className="event-row">
            {events.map((event) => (
              <article className="event-card" key={event.occurrence_key}>
                <div className="thumb">
                  {event.flyer_url ? (
                    <img src={event.flyer_url} alt="" />
                  ) : (
                    <span>{formatShortDate(event.occurrence_start)}</span>
                  )}
                </div>
                <h3>{event.title}</h3>
                <p className="caption">
                  {formatShortDate(event.occurrence_start)} · {formatEventTime(event.occurrence_start, event.all_day)}
                </p>
                <p>{event.description}</p>
                <Link href={`/events?event=${event.id}`}>View Event</Link>
              </article>
            ))}
          </div>
          {events.length === 0 ? <p>No upcoming events are published yet.</p> : null}
          <p style={{ marginTop: "1.4rem" }}>
            <Link className="btn" href="/events">View the calendar</Link>
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="kicker">Ministries</p>
          <h2>Find your place</h2>
          <div className="ministry-grid">
            {ministries[0] ? (
              <article className="panel">
                <div className="frame">
                  <img src={ministries[0].image_url} alt="" />
                </div>
                <h3>{ministries[0].name}</h3>
                <p>{ministries[0].summary}</p>
                <Link href={`/ministries/${ministries[0].slug}`}>Learn more</Link>
              </article>
            ) : null}
            <div className="ministry-stack">
              {ministries.slice(1).map((ministry) => (
                <article className="panel" key={ministry.id}>
                  <h3>{ministry.name}</h3>
                  <p>{ministry.summary}</p>
                  <Link href={`/ministries/${ministry.slug}`}>Learn more</Link>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section section-stone">
        <div className="wrap">
          <p className="kicker">Memories</p>
          <h2>A Year in Review</h2>
          <p>{content.year_intro}</p>
          <div className="memory-grid">
            {(gallery?.photos ?? []).slice(0, 6).map((photo) => (
              <figure className="memory-card frame" key={photo.id}>
                {photo.image_url ? (
                  <img src={photo.image_url} alt={photo.caption || "Church memory"} />
                ) : (
                  <div className="placeholder-art">Upload a photograph</div>
                )}
                <figcaption className="caption">
                  {photo.caption}
                  {photo.taken_on ? ` · ${String(photo.taken_on).slice(0, 10)}` : ""}
                </figcaption>
              </figure>
            ))}
          </div>
          <p style={{ marginTop: "1.4rem" }}>
            <Link className="btn btn-outline" href="/year-in-review">View All Memories</Link>
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap split reverse">
          <div>
            <p className="kicker">Media</p>
            <h2>{latestVideo?.title || "Watch the latest message"}</h2>
            <p>
              {latestVideo
                ? "From The Summit Church YouTube channel."
                : "Latest messages are published on the church YouTube channel."}
            </p>
            <div className="hero-actions">
              {latestVideo ? (
                <a className="btn" href={latestVideo.external_url}>Watch Now</a>
              ) : (
                <a className="btn" href={CHURCH.youtubeChannel}>Watch Now</a>
              )}
              <a className="btn btn-outline" href={CHURCH.youtubeChannel}>YouTube channel</a>
            </div>
          </div>
          <div className="frame">
            {latestVideo ? (
              <img src={`https://i.ytimg.com/vi/${latestVideo.youtube_id}/hqdefault.jpg`} alt="" />
            ) : (
              <div className="placeholder-art">Latest message</div>
            )}
          </div>
        </div>
      </section>

      <section className="section section-aqua">
        <div className="wrap">
          <p className="kicker">Next steps</p>
          <h2>Get involved</h2>
          <div className="cta-grid">
            <article className="cta teal">
              <div>
                <h3>Join a Ministry</h3>
                <p>Explore Summit Kids, CORE Youth, Life Groups, and fellowships.</p>
              </div>
              <Link className="btn" href="/ministries">Join a Ministry</Link>
            </article>
            <article className="cta aqua">
              <div>
                <h3>Request Prayer</h3>
                <p>Share a request privately with the church prayer team.</p>
              </div>
              <Link className="btn btn-teal" href="/prayer">Request Prayer</Link>
            </article>
            <article className="cta stone">
              <div>
                <h3>Serve With Us</h3>
                <p>Tell the church how you would like to serve.</p>
              </div>
              <Link className="btn btn-outline" href="/serve">Serve With Us</Link>
            </article>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap split">
          <div>
            <p className="kicker">Visit Us</p>
            <h2>You are welcome here</h2>
            <p>{CHURCH.address}</p>
            <p>{CHURCH.sunday}</p>
            <p>
              <a href={CHURCH.phoneHref}>{CHURCH.phone}</a>
              <br />
              <a href={`mailto:${CHURCH.email}`}>{CHURCH.email}</a>
            </p>
            <a className="btn" href={CHURCH.directionsUrl}>Get Directions</a>
          </div>
          <ChurchMap />
        </div>
      </section>
    </PublicShell>
  );
}
