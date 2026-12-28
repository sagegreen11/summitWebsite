import { ensureReady } from "./ready";
import { sql, sqlOne } from "./db";
import { expandEvents, type EventOccurrence, type EventRow } from "./events";

export type ContentMap = Record<string, string>;

export async function getContent(): Promise<ContentMap> {
  await ensureReady();
  const rows = await sql<{ key: string; value: string }>(
    "select key, value from site_content",
  );
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}

export async function getPublishedMinistries() {
  await ensureReady();
  return sql<{
    id: string;
    slug: string;
    name: string;
    summary: string;
    body: string;
    meeting_info: string;
    contact_info: string;
    image_url: string;
    connect_url: string;
    connect_label: string;
  }>(
    "select id, slug, name, summary, body, meeting_info, contact_info, image_url, connect_url, connect_label from ministries where published = true order by sort_order, name",
  );
}

export async function getMinistry(slug: string) {
  await ensureReady();
  return sqlOne<{
    id: string;
    slug: string;
    name: string;
    summary: string;
    body: string;
    meeting_info: string;
    contact_info: string;
    image_url: string;
    connect_url: string;
    connect_label: string;
    published: boolean;
  }>("select * from ministries where slug = $1", [slug]);
}

export async function getEventsInRange(start: Date, end: Date, publishedOnly = true) {
  await ensureReady();
  const rows = await sql<EventRow>(
    publishedOnly
      ? "select * from events where published = true"
      : "select * from events",
  );
  return expandEvents(rows, start, end);
}

export async function getUpcomingEvents(limit = 4): Promise<EventOccurrence[]> {
  const start = new Date();
  const end = new Date(start.getTime() + 180 * 24 * 60 * 60 * 1000);
  const events = await getEventsInRange(start, end, true);
  return events.filter((event) => new Date(event.occurrence_start) >= start).slice(0, limit);
}

export async function getGalleries(publishedOnly = true) {
  await ensureReady();
  const galleries = await sql<{
    id: string;
    year: number;
    title: string;
    published: boolean;
  }>(
    publishedOnly
      ? "select id, year, title, published from galleries where published = true order by year desc, sort_order"
      : "select id, year, title, published from galleries order by year desc, sort_order",
  );
  const photos = await sql<{
    id: string;
    gallery_id: string;
    image_url: string;
    caption: string;
    taken_on: string | null;
    sort_order: number;
    placeholder: boolean;
  }>("select * from gallery_photos order by sort_order, caption");
  return galleries.map((gallery) => ({
    ...gallery,
    photos: photos.filter((photo) => photo.gallery_id === gallery.id),
  }));
}

export async function getMedia(publishedOnly = true) {
  await ensureReady();
  return sql<{
    id: string;
    title: string;
    kind: string;
    speaker: string;
    series: string;
    published_on: string | null;
    youtube_id: string;
    audio_url: string;
    external_url: string;
    description: string;
    published: boolean;
  }>(
    publishedOnly
      ? "select * from media_items where published = true order by published_on desc nulls last, sort_order, title"
      : "select * from media_items order by published_on desc nulls last, sort_order, title",
  );
}

export async function getOpportunities(publishedOnly = true) {
  await ensureReady();
  return sql<{
    id: string;
    title: string;
    description: string;
    image_url: string;
    published: boolean;
  }>(
    publishedOnly
      ? "select * from serve_opportunities where published = true order by sort_order, title"
      : "select * from serve_opportunities order by sort_order, title",
  );
}
