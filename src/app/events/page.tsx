import { CalendarApp } from "@/components/CalendarApp";
import { slot } from "@/components/Photo";
import { JsonLd, PublicShell } from "@/components/PublicShell";
import { getContent, getEventsInRange, getUpcomingEvents } from "@/lib/content";
import { addKeyDays, dayKey, startOfKey } from "@/lib/events";
import { eventSchema, pageInfo } from "@/lib/seo";

export const dynamic = "force-dynamic";
const page = pageInfo("Events", "Calendar of events at The Summit Church in Hackensack, NJ.", "/events");
export const metadata = page.metadata;

async function findEvent(value?: string) {
  if (!value) return null;
  const [id, day] = value.split(":");
  if (day && /^\d{4}-\d{2}-\d{2}$/.test(day)) {
    const events = await getEventsInRange(startOfKey(day), startOfKey(addKeyDays(day, 1)));
    return events.find((e) => e.occurrence_key === value) ?? null;
  }
  const now = new Date();
  const events = await getEventsInRange(now, new Date(now.getTime() + 365 * 86_400_000));
  return events.find((e) => e.id === id) ?? null;
}

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ event?: string }> }) {
  const { event } = await searchParams;
  const [content, initial, upcoming] = await Promise.all([getContent(), findEvent(event), getUpcomingEvents(10)]);
  return (
    <PublicShell share={page.share}>
      {upcoming.length ? <JsonLd data={upcoming.map(eventSchema)} /> : null}
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">Calendar</p>
          <h1>Events</h1>
          <p>{content.events_intro}</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <CalendarApp
            key={event ?? "calendar"}
            today={dayKey(new Date())}
            initialEvent={initial ? { ...initial, exceptions: undefined } : null}
            defaultImage={slot(content, "img_event_default")}
          />
        </div>
      </section>
    </PublicShell>
  );
}
