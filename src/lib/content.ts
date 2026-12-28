import { cache } from "react";
import { ensureReady } from "./ready";
import { sql, sqlOne } from "./db";
import { expandEvents, type EventOccurrence, type EventRow } from "./events";

export type ContentMap = Record<string, string>;

export const getContent = cache(async (): Promise<ContentMap> => {
  await ensureReady();
  const rows = await sql<{ key: string; value: string }>("select key, value from site_content");
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
});

export type Ministry = {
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
  sort_order: number;
  published: boolean;
};

export async function getPublishedMinistries() {
  await ensureReady();
  return sql<Ministry>("select * from ministries where published = true order by sort_order, name");
}

export async function getMinistry(slug: string) {
  await ensureReady();
  return sqlOne<Ministry>("select * from ministries where slug = $1", [slug]);
}

export const EVENT_COLUMNS =
  "id, title, description, location, starts_at, ends_at, all_day, registration_url, flyer_url, canva_url, published, recurrence, to_char(recurrence_until, 'YYYY-MM-DD') as recurrence_until";

export async function getEventRows(publishedOnly = true): Promise<EventRow[]> {
  await ensureReady();
  const rows = await sql<EventRow>(
    `select ${EVENT_COLUMNS} from events ${publishedOnly ? "where published = true" : ""} order by starts_at`,
  );
  const exceptions = await sql<{ event_id: string; occurs_on: string }>(
    "select event_id, to_char(occurs_on, 'YYYY-MM-DD') as occurs_on from event_exceptions order by occurs_on",
  );
  return rows.map((row) => ({
    ...row,
    exceptions: exceptions.filter((e) => e.event_id === row.id).map((e) => e.occurs_on),
  }));
}

export async function getEventsInRange(start: Date, end: Date, publishedOnly = true) {
  return expandEvents(await getEventRows(publishedOnly), start, end);
}

export async function getUpcomingEvents(limit = 4): Promise<EventOccurrence[]> {
  const start = new Date();
  const end = new Date(start.getTime() + 180 * 24 * 60 * 60 * 1000);
  const events = await getEventsInRange(start, end, true);
  return events.filter((event) => new Date(event.occurrence_start) >= start).slice(0, limit);
}

export type GalleryPhoto = {
  id: string;
  gallery_id: string;
  image_url: string;
  caption: string;
  taken_on: string | null;
  sort_order: number;
  placeholder: boolean;
  alt_text: string;
};

export async function getGalleries(publishedOnly = true) {
  await ensureReady();
  const galleries = await sql<{ id: string; year: number; title: string; published: boolean }>(
    `select id, year, title, published from galleries ${publishedOnly ? "where published = true" : ""} order by year desc, sort_order`,
  );
  const photos = await sql<GalleryPhoto>(
    "select id, gallery_id, image_url, caption, to_char(taken_on, 'YYYY-MM-DD') as taken_on, sort_order, placeholder, alt_text from gallery_photos order by sort_order, id",
  );
  return galleries.map((gallery) => ({
    ...gallery,
    photos: photos.filter((photo) => photo.gallery_id === gallery.id),
  }));
}

export type MediaItem = {
  id: string;
  title: string;
  kind: string;
  speaker: string;
  series: string;
  published_on: string | null;
  youtube_id: string;
  audio_url: string;
  external_url: string;
  thumbnail_url: string;
  description: string;
  published: boolean;
};

export const MEDIA_COLUMNS =
  "id, title, kind, speaker, series, to_char(published_on, 'YYYY-MM-DD') as published_on, youtube_id, audio_url, external_url, thumbnail_url, description, published";

export const MEDIA_PAGE_SIZE = 12;

export type MediaQuery = { q?: string; kind?: string; series?: string; speaker?: string; page?: number };

export async function searchMedia(query: MediaQuery, { publishedOnly = true, pageSize = MEDIA_PAGE_SIZE } = {}) {
  await ensureReady();
  const where: string[] = publishedOnly ? ["published = true"] : [];
  const params: unknown[] = [];
  const add = (clause: string, value: unknown) => {
    params.push(value);
    where.push(clause.replaceAll("?", `$${params.length}`));
  };
  const q = query.q?.trim().slice(0, 100);
  if (q) {
    add(
      "(title ilike ? or speaker ilike ? or series ilike ? or description ilike ?)",
      `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`,
    );
  }
  if (query.kind) add("kind = ?", query.kind);
  if (query.series) add("series = ?", query.series);
  if (query.speaker) add("speaker = ?", query.speaker);
  const clause = where.length ? `where ${where.join(" and ")}` : "";
  const count = await sqlOne<{ n: number }>(`select count(*)::int as n from media_items ${clause}`, params);
  const total = Number(count?.n ?? 0);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, Math.floor(query.page || 1)), pages);
  const items = await sql<MediaItem>(
    `select ${MEDIA_COLUMNS} from media_items ${clause}
     order by published_on desc nulls last, sort_order, title, id
     limit $${params.length + 1} offset $${params.length + 2}`,
    [...params, pageSize, (page - 1) * pageSize],
  );
  return { items, total, page, pages };
}

export async function getMediaFacets() {
  await ensureReady();
  const rows = await sql<{ field: string; value: string; n: number }>(
    `select 'kind' as field, kind as value, count(*)::int as n from media_items where published group by kind
     union all select 'series', series, count(*)::int from media_items where published and series <> '' group by series
     union all select 'speaker', speaker, count(*)::int from media_items where published and speaker <> '' group by speaker`,
  );
  const pick = (field: string) =>
    rows.filter((r) => r.field === field).map((r) => ({ value: r.value, count: Number(r.n) })).sort((a, b) => a.value.localeCompare(b.value));
  return { kinds: pick("kind"), series: pick("series"), speakers: pick("speaker") };
}

export async function getLatestVideo() {
  await ensureReady();
  return sqlOne<MediaItem>(
    `select ${MEDIA_COLUMNS} from media_items where published = true and youtube_id <> ''
     order by (kind = 'sermon') desc, published_on desc nulls last, sort_order limit 1`,
  );
}

export async function getMediaItem(id: string) {
  await ensureReady();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  return sqlOne<MediaItem>(`select ${MEDIA_COLUMNS} from media_items where id = $1 and published = true`, [id]);
}

export async function getOpportunities(publishedOnly = true) {
  await ensureReady();
  return sql<{ id: string; title: string; description: string; image_url: string; published: boolean; sort_order: number }>(
    `select * from serve_opportunities ${publishedOnly ? "where published = true" : ""} order by sort_order, title`,
  );
}
