export const CHURCH_TZ = "America/New_York";

export const RECURRENCES = ["none", "weekly", "biweekly", "monthly", "monthly_weekday"] as const;
export type Recurrence = (typeof RECURRENCES)[number];

export type EventRow = {
  id: string;
  title: string;
  description: string;
  location: string;
  starts_at: string | Date;
  ends_at: string | Date | null;
  all_day: boolean;
  registration_url: string;
  flyer_url: string;
  canva_url: string;
  published: boolean;
  recurrence: string;
  recurrence_until: string | Date | null;
  exceptions?: string[];
};

export type EventOccurrence = EventRow & {
  occurrence_start: string;
  occurrence_end: string | null;
  occurrence_key: string;
  occurrence_day: string;
};

const DAY_MS = 86_400_000;

const partsFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: CHURCH_TZ,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

function wall(date: Date) {
  const p: Record<string, number> = {};
  for (const part of partsFormat.formatToParts(date)) {
    if (part.type !== "literal") p[part.type] = Number(part.value);
  }
  return { y: p.year, m: p.month, d: p.day, h: p.hour, mi: p.minute, s: p.second };
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

/** Calendar day (YYYY-MM-DD) of an instant in the church's time zone. */
export function dayKey(value: string | Date): string {
  const w = wall(new Date(value));
  return `${w.y}-${pad(w.m)}-${pad(w.d)}`;
}

/** Converts a church-local wall time into an instant. */
export function fromChurchTime(y: number, m: number, d: number, h = 0, mi = 0): Date {
  const target = Date.UTC(y, m - 1, d, h, mi);
  let guess = target;
  for (let i = 0; i < 3; i += 1) {
    const w = wall(new Date(guess));
    const seen = Date.UTC(w.y, w.m - 1, w.d, w.h, w.mi, w.s);
    const diff = target - seen;
    if (diff === 0) break;
    guess += diff;
  }
  return new Date(guess);
}

export function toChurchInput(value: string | Date | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const w = wall(date);
  return `${w.y}-${pad(w.m)}-${pad(w.d)}T${pad(w.h)}:${pad(w.mi)}`;
}

export function parseChurchInput(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value);
  if (!match) {
    const fallback = new Date(value);
    return value && !Number.isNaN(fallback.getTime()) ? fallback : null;
  }
  const [, y, m, d, h, mi] = match.map(Number);
  return fromChurchTime(y, m, d, h, mi);
}

/* Day-key arithmetic, independent of the visitor's own time zone. */
export function keyToUtc(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}
export function utcToKey(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}
export function addKeyDays(key: string, days: number): string {
  return utcToKey(new Date(keyToUtc(key).getTime() + days * DAY_MS));
}
export function keyWeekday(key: string): number {
  return keyToUtc(key).getUTCDay();
}
export function startOfKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return fromChurchTime(y, m, d);
}
export function formatKey(key: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" }).format(keyToUtc(key));
}

export function dateOnly(value: string | Date | null | undefined): string {
  if (!value) return "";
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? "" : utcToKey(value);
  const iso = /^(\d{4}-\d{2}-\d{2})/.exec(value);
  if (iso) return iso[1];
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "" : utcToKey(parsed);
}

function daysInMonth(y: number, m: number) {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

function monthDay(y: number, m: number, rule: string, base: { d: number; weekday: number; nth: number }) {
  if (rule === "monthly_weekday") {
    const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
    let d = 1 + ((base.weekday - first + 7) % 7) + (base.nth - 1) * 7;
    if (d > daysInMonth(y, m)) d -= 7;
    return d;
  }
  return Math.min(base.d, daysInMonth(y, m));
}

export function expandEvents(rows: EventRow[], rangeStart: Date, rangeEnd: Date): EventOccurrence[] {
  const out: EventOccurrence[] = [];
  for (const row of rows) {
    const start = new Date(row.starts_at);
    if (Number.isNaN(start.getTime())) continue;
    const end = row.ends_at ? new Date(row.ends_at) : null;
    const duration = end && end > start ? end.getTime() - start.getTime() : 0;
    const rule = (RECURRENCES as readonly string[]).includes(row.recurrence) ? row.recurrence : "none";
    const until = dateOnly(row.recurrence_until);
    const skipped = new Set(row.exceptions ?? []);
    const w = wall(start);
    const baseKey = `${w.y}-${pad(w.m)}-${pad(w.d)}`;
    const base = { d: w.d, weekday: keyWeekday(baseKey), nth: Math.ceil(w.d / 7) };

    const push = (occ: Date, key: string) => {
      if (skipped.has(key)) return;
      const occEnd = duration ? new Date(occ.getTime() + duration) : null;
      const overlaps = occ < rangeEnd && (occEnd ? occEnd > rangeStart : occ >= rangeStart);
      if (!overlaps) return;
      out.push({
        ...row,
        occurrence_start: occ.toISOString(),
        occurrence_end: occEnd ? occEnd.toISOString() : null,
        occurrence_key: `${row.id}:${key}`,
        occurrence_day: key,
      });
    };

    if (rule === "none") {
      push(start, baseKey);
      continue;
    }

    const lastKey = dayKey(rangeEnd);
    const firstKey = dayKey(new Date(rangeStart.getTime() - duration - DAY_MS));
    const step = rule === "weekly" ? 7 : rule === "biweekly" ? 14 : 0;
    let index = 0;
    if (firstKey > baseKey) {
      if (step) {
        index = Math.floor((keyToUtc(firstKey).getTime() - keyToUtc(baseKey).getTime()) / DAY_MS / step);
      } else {
        const [fy, fm] = firstKey.split("-").map(Number);
        index = Math.max(0, (fy - w.y) * 12 + (fm - w.m));
      }
    }
    for (let guard = 0; guard < 800; guard += 1, index += 1) {
      let key: string;
      if (step) key = addKeyDays(baseKey, index * step);
      else {
        const total = w.m - 1 + index;
        const y = w.y + Math.floor(total / 12);
        const m = (total % 12) + 1;
        key = `${y}-${pad(m)}-${pad(monthDay(y, m, rule, base))}`;
      }
      if (key > lastKey || (until && key > until)) break;
      const [y, m, d] = key.split("-").map(Number);
      push(fromChurchTime(y, m, d, w.h, w.mi), key);
    }
  }
  return out.sort((a, b) => a.occurrence_start.localeCompare(b.occurrence_start));
}

export function recurrenceLabel(rule: string): string {
  switch (rule) {
    case "weekly":
      return "Repeats weekly";
    case "biweekly":
      return "Repeats every two weeks";
    case "monthly":
      return "Repeats monthly";
    case "monthly_weekday":
      return "Repeats monthly on this weekday";
    default:
      return "";
  }
}

export function formatEventDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: CHURCH_TZ,
  }).format(new Date(iso));
}

export function formatEventTime(iso: string, allDay: boolean): string {
  if (allDay) return "All day";
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: CHURCH_TZ,
  }).format(new Date(iso));
}

export function formatTimeRange(event: Pick<EventOccurrence, "occurrence_start" | "occurrence_end" | "all_day">) {
  if (event.all_day) return "All day";
  const start = formatEventTime(event.occurrence_start, false);
  return event.occurrence_end ? `${start} – ${formatEventTime(event.occurrence_end, false)}` : start;
}

export function formatShortDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: CHURCH_TZ,
  }).format(new Date(iso));
}
