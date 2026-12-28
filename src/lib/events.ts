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
};

export type EventOccurrence = EventRow & {
  occurrence_start: string;
  occurrence_end: string | null;
  occurrence_key: string;
};

function asDate(value: string | Date | null): Date | null {
  if (!value) return null;
  return value instanceof Date ? value : new Date(value);
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

function addMonths(date: Date, months: number): Date {
  const next = new Date(date.getTime());
  const day = next.getUTCDate();
  next.setUTCMonth(next.getUTCMonth() + months);
  if (next.getUTCDate() < day) next.setUTCDate(0);
  return next;
}

export function expandEvents(
  rows: EventRow[],
  rangeStart: Date,
  rangeEnd: Date,
): EventOccurrence[] {
  const out: EventOccurrence[] = [];
  for (const row of rows) {
    const start = asDate(row.starts_at);
    if (!start) continue;
    const end = asDate(row.ends_at);
    const duration = end ? end.getTime() - start.getTime() : 0;
    const until = row.recurrence_until
      ? new Date(`${String(row.recurrence_until).slice(0, 10)}T23:59:59.000Z`)
      : null;
    const rule = row.recurrence || "none";
    let cursor = new Date(start.getTime());
    let guard = 0;
    while (cursor <= rangeEnd && guard < 400) {
      guard += 1;
      if (until && cursor > until) break;
      const occEnd = duration ? new Date(cursor.getTime() + duration) : null;
      const overlaps =
        cursor < rangeEnd && (occEnd ? occEnd >= rangeStart : cursor >= rangeStart);
      if (overlaps) {
        out.push({
          ...row,
          occurrence_start: cursor.toISOString(),
          occurrence_end: occEnd ? occEnd.toISOString() : null,
          occurrence_key: `${row.id}:${cursor.toISOString()}`,
        });
      }
      if (rule === "weekly") cursor = addDays(cursor, 7);
      else if (rule === "biweekly") cursor = addDays(cursor, 14);
      else if (rule === "monthly") cursor = addMonths(cursor, 1);
      else break;
    }
  }
  return out.sort(
    (a, b) =>
      new Date(a.occurrence_start).getTime() - new Date(b.occurrence_start).getTime(),
  );
}

export function formatEventDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "America/New_York",
  }).format(new Date(iso));
}

export function formatEventTime(iso: string, allDay: boolean): string {
  if (allDay) return "Time not listed";
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/New_York",
  }).format(new Date(iso));
}

export function formatShortDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "America/New_York",
  }).format(new Date(iso));
}
