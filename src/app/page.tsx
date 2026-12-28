import type { Metadata } from "next";
import Link from "next/link";
import { ChurchMap } from "@/components/ChurchMap";
import { MemoryGrid, Photo, slot, SlotPhoto } from "@/components/Photo";
import { JsonLd, PublicShell } from "@/components/PublicShell";
import { CHURCH } from "@/lib/church";
import { getContent, getGalleries, getLatestVideo, getPublishedMinistries, getUpcomingEvents } from "@/lib/content";
import { formatEventTime, formatKey, formatShortDate } from "@/lib/events";
import { formatMediaDate } from "@/lib/mediaKinds";
import { absolute, eventSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";

const share = {
  title: "The Summit Church | Hackensack, NJ",
  description: "The Summit Church is a church in Hackensack, NJ. Join us for Sunday worship at 10:00 AM at 720 Summit Avenue.",
  path: "/",
};
export const metadata: Metadata = { description: share.description, alternates: { canonical: absolute("/") } };

export default async function HomePage() {
  const [content, events, ministries, galleries, latestVideo] = await Promise.all([
    getContent(),
    getUpcomingEvents(4),
    getPublishedMinistries(),
    getGalleries(true),
    getLatestVideo(),
  ]);
  const gallery = galleries[0];
  const eventImage = slot(content, "img_event_default");

  return (
    <PublicShell share={share}>
      {events.length ? <JsonLd data={events.map(eventSchema)} /> : null}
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
            <SlotPhoto content={content} name="img_hero" eager />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap split">
          <div className="frame offset-frame">
            <SlotPhoto content={content} name="img_welcome" />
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
                  {event.flyer_url || eventImage.src ? (
                    <img src={event.flyer_url || eventImage.src} alt={event.flyer_url ? `Flyer for ${event.title}` : eventImage.alt} loading="lazy" />
                  ) : (
                    <div className="event-art small" aria-hidden="true">
                      <span>{formatKey(event.occurrence_day, { month: "short" })}</span>
                      <strong>{Number(event.occurrence_day.slice(8))}</strong>
                    </div>
                  )}
                </div>
                <h3>{event.title}</h3>
                <p className="caption">
                  {formatShortDate(event.occurrence_start)} · {formatEventTime(event.occurrence_start, event.all_day)}
                </p>
                {event.description || event.location ? <p className="clamp">{event.description || event.location}</p> : null}
                <Link href={`/events?event=${encodeURIComponent(event.occurrence_key)}`}>View Event</Link>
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
            {ministries.map((ministry) => (
              <article className="panel ministry-card" key={ministry.id}>
                <div className="frame">
                  <Photo src={ministry.image_url} alt={ministry.name} />
                </div>
                <div>
                  <h3>{ministry.name}</h3>
                  <p>{ministry.summary}</p>
                  <Link href={`/ministries/${ministry.slug}`}>Learn more<span className="sr-only"> about {ministry.name}</span></Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-stone">
        <div className="wrap">
          <p className="kicker">Memories</p>
          <h2>A Year in Review</h2>
          <p>{content.year_intro}</p>
          {gallery ? (
            <>
              <div className="view-switch year-switch">
                {galleries.map((g) => (
                  <Link key={g.id} className={`btn btn-small ${g.id === gallery.id ? "btn-teal" : "btn-outline"}`} href={`/year-in-review?year=${g.year}`}>{g.year}</Link>
                ))}
              </div>
              <MemoryGrid photos={gallery.photos.filter((p) => p.image_url || p.caption)} year={gallery.year} />
            </>
          ) : null}
          <p style={{ marginTop: "1.4rem" }}>
            <Link className="btn btn-outline" href="/year-in-review">View All Memories</Link>
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap split reverse">
          <div>
            <p className="kicker">Latest message</p>
            <h2>{latestVideo?.title || "Watch the latest message"}</h2>
            {latestVideo ? (
              <p>{[latestVideo.speaker, formatMediaDate(latestVideo.published_on)].filter(Boolean).join(" · ")}</p>
            ) : null}
            <div className="hero-actions">
              <Link className="btn" href={latestVideo ? `/media?watch=${latestVideo.id}` : "/media"}>Watch Now</Link>
              <a className="btn btn-outline" href={CHURCH.youtubeChannel}>YouTube channel</a>
            </div>
          </div>
          <div className="frame">
            {latestVideo ? (
              <Link href={`/media?watch=${latestVideo.id}`} aria-label={`Watch ${latestVideo.title}`}>
                <img className="wide" src={latestVideo.thumbnail_url || `https://i.ytimg.com/vi/${latestVideo.youtube_id}/hqdefault.jpg`} alt="" loading="lazy" />
              </Link>
            ) : (
              <SlotPhoto content={content} name="img_media_audio" />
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
