"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  addKeyDays,
  dayKey,
  formatEventDate,
  formatEventTime,
  formatKey,
  formatTimeRange,
  keyToUtc,
  keyWeekday,
  recurrenceLabel,
  utcToKey,
  type EventOccurrence,
} from "@/lib/events";
import { canvaEmbedUrl } from "@/lib/links";

type View = "day" | "week" | "month";

const stamp = (date: Date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
const compact = (key: string) => key.replace(/-/g, "");

function span(event: EventOccurrence) {
  const start = new Date(event.occurrence_start);
  const end = event.occurrence_end ? new Date(event.occurrence_end) : new Date(start.getTime() + 3_600_000);
  return { start, end };
}

function allDayEnd(event: EventOccurrence) {
  if (!event.occurrence_end) return addKeyDays(event.occurrence_day, 1);
  const last = dayKey(new Date(new Date(event.occurrence_end).getTime() - 1));
  return addKeyDays(last, 1);
}

function googleUrl(event: EventOccurrence) {
  const { start, end } = span(event);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: event.all_day ? `${compact(event.occurrence_day)}/${compact(allDayEnd(event))}` : `${stamp(start)}/${stamp(end)}`,
    details: event.description,
    location: event.location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

const icsText = (value: string) => value.replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\r?\n/g, "\\n");

function downloadIcs(event: EventOccurrence) {
  const { start, end } = span(event);
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//The Summit Church//Events//EN",
    "BEGIN:VEVENT",
    `UID:${event.occurrence_key}@thesummitnj.org`,
    `DTSTAMP:${stamp(new Date())}`,
    event.all_day ? `DTSTART;VALUE=DATE:${compact(event.occurrence_day)}` : `DTSTART:${stamp(start)}`,
    event.all_day ? `DTEND;VALUE=DATE:${compact(allDayEnd(event))}` : `DTEND:${stamp(end)}`,
    `SUMMARY:${icsText(event.title)}`,
    `DESCRIPTION:${icsText(event.description)}`,
    `LOCATION:${icsText(event.location)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${event.title.replace(/[^\w]+/g, "-")}.ics`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function monthStart(key: string, offset = 0) {
  const d = keyToUtc(key);
  return utcToKey(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + offset, 1)));
}

function rangeFor(view: View, cursor: string) {
  if (view === "day") return { start: cursor, end: addKeyDays(cursor, 1) };
  if (view === "week") {
    const start = addKeyDays(cursor, -keyWeekday(cursor));
    return { start, end: addKeyDays(start, 7) };
  }
  const first = monthStart(cursor);
  const start = addKeyDays(first, -keyWeekday(first));
  return { start, end: addKeyDays(start, 42) };
}

export function CalendarApp({
  today,
  initialEvent,
  defaultImage,
}: {
  today: string;
  initialEvent?: EventOccurrence | null;
  defaultImage?: { src: string; alt: string };
}) {
  const [view, setView] = useState<View>("month");
  const [cursor, setCursor] = useState(initialEvent?.occurrence_day ?? today);
  const [events, setEvents] = useState<EventOccurrence[]>([]);
  const [selected, setSelected] = useState<EventOccurrence | null>(initialEvent ?? null);
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const range = useMemo(() => rangeFor(view, cursor), [cursor, view]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/events?from=${range.start}&to=${range.end}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load events");
        return response.json();
      })
      .then((data: { events: EventOccurrence[] }) => {
        setEvents(data.events);
        setError("");
      })
      .catch((err: Error) => {
        if (err.name !== "AbortError") setError("Events could not be loaded. Please try again.");
      });
    return () => controller.abort();
  }, [range.start, range.end]);

  useEffect(() => {
    if (!selected) return;
    dialog.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
      if (event.key === "Tab" && dialog.current) {
        const items = Array.from(dialog.current.querySelectorAll<HTMLElement>("a[href], button, iframe"));
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  function open(event: EventOccurrence, target: HTMLElement) {
    opener.current = target;
    setSelected(event);
  }
  function close() {
    setSelected(null);
    opener.current?.focus();
  }

  const byDay = useMemo(() => {
    const map = new Map<string, EventOccurrence[]>();
    for (const event of events) {
      const last = event.occurrence_end ? dayKey(new Date(new Date(event.occurrence_end).getTime() - 1)) : event.occurrence_day;
      for (let key = event.occurrence_day, n = 0; key <= last && n < 60; key = addKeyDays(key, 1), n += 1) {
        map.set(key, [...(map.get(key) ?? []), event]);
      }
    }
    return map;
  }, [events]);
  const on = (key: string) => byDay.get(key) ?? [];

  const label =
    view === "month"
      ? formatKey(cursor, { month: "long", year: "numeric" })
      : view === "week"
        ? `Week of ${formatKey(range.start, { month: "long", day: "numeric", year: "numeric" })}`
        : formatKey(cursor, { weekday: "long", month: "long", day: "numeric", year: "numeric" });

  function shift(direction: number) {
    if (view === "day") setCursor(addKeyDays(cursor, direction));
    else if (view === "week") setCursor(addKeyDays(cursor, direction * 7));
    else setCursor(monthStart(cursor, direction));
  }
  function openDay(key: string) {
    setCursor(key);
    setView("day");
  }

  const canva = selected ? canvaEmbedUrl(selected.canva_url) : null;

  return (
    <div>
      <div className="calendar-toolbar">
        <div className="view-switch" role="group" aria-label="Calendar view">
          {(["day", "week", "month"] as View[]).map((item) => (
            <button key={item} type="button" aria-pressed={view === item} onClick={() => setView(item)}>
              {item[0].toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>
        <strong className="calendar-label" aria-live="polite">{label}</strong>
        <div className="view-switch">
          <button type="button" onClick={() => shift(-1)}>Previous</button>
          <button type="button" onClick={() => setCursor(today)}>Today</button>
          <button type="button" onClick={() => shift(1)}>Next</button>
        </div>
      </div>
      {error ? <p className="error" role="alert">{error}</p> : null}

      {view === "month" ? (
        <div className="month-grid" aria-label="Month calendar">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div className="dow" key={day}>{day}</div>
          ))}
          {Array.from({ length: 42 }, (_, index) => {
            const key = addKeyDays(range.start, index);
            const items = on(key);
            const inMonth = key.slice(0, 7) === cursor.slice(0, 7);
            return (
              <div className={`month-cell${inMonth ? "" : " muted"}${key === today ? " today" : ""}`} key={key}>
                <button
                  className="daynum"
                  type="button"
                  aria-label={`${formatKey(key, { weekday: "long", month: "long", day: "numeric" })}, ${items.length} events`}
                  onClick={() => openDay(key)}
                >
                  {Number(key.slice(8))}
                </button>
                {items.slice(0, 3).map((event) => (
                  <button className="event-pill" type="button" key={event.occurrence_key} onClick={(e) => open(event, e.currentTarget)}>
                    {event.title}
                  </button>
                ))}
                {items.length > 3 ? (
                  <button className="event-more" type="button" onClick={() => openDay(key)}>+{items.length - 3} more</button>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}

      {view === "week" ? (
        <div className="week-grid">
          {Array.from({ length: 7 }, (_, index) => {
            const key = addKeyDays(range.start, index);
            const items = on(key);
            return (
              <div className={`week-col${key === today ? " today" : ""}`} key={key}>
                <strong>{formatKey(key, { weekday: "short", month: "short", day: "numeric" })}</strong>
                {items.length === 0 ? <p className="caption">No events</p> : null}
                {items.map((event) => (
                  <button className="event-pill" type="button" key={event.occurrence_key} onClick={(e) => open(event, e.currentTarget)}>
                    {formatEventTime(event.occurrence_start, event.all_day)} · {event.title}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      ) : null}

      {view === "day" ? (
        <div className="day-list">
          {on(cursor).length === 0 ? <p>No events are scheduled for this day.</p> : null}
          {on(cursor).map((event) => (
            <button className="panel day-item" type="button" key={event.occurrence_key} onClick={(e) => open(event, e.currentTarget)}>
              <strong>{event.title}</strong>
              <span className="caption">{formatTimeRange(event)}{event.location ? ` · ${event.location}` : ""}</span>
              {event.description ? <span>{event.description}</span> : null}
            </button>
          ))}
        </div>
      ) : null}

      {selected ? (
        <div className="modal-backdrop" onClick={close}>
          <div
            ref={dialog}
            tabIndex={-1}
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-head">
              <p className="kicker">{recurrenceLabel(selected.recurrence) || "Event"}</p>
              <button className="btn btn-outline btn-small" type="button" onClick={close}>Close</button>
            </div>
            <h2 id="event-title">{selected.title}</h2>
            <div className="modal-body">
              <div className="modal-flyer">
                {selected.flyer_url ? (
                  <img className="flyer" src={selected.flyer_url} alt={`Flyer for ${selected.title}`} />
                ) : canva ? (
                  <iframe title={`Flyer for ${selected.title}`} src={canva} loading="lazy" allowFullScreen className="canva-frame" />
                ) : defaultImage?.src ? (
                  <img className="flyer" src={defaultImage.src} alt={defaultImage.alt} />
                ) : (
                  <div className="event-art">
                    <span>{formatKey(selected.occurrence_day, { month: "long" })}</span>
                    <strong>{Number(selected.occurrence_day.slice(8))}</strong>
                    <span>{formatKey(selected.occurrence_day, { weekday: "long" })}</span>
                  </div>
                )}
              </div>
              <div>
                <dl className="event-facts">
                  <dt>Date</dt>
                  <dd>{formatEventDate(selected.occurrence_start)}</dd>
                  <dt>Time</dt>
                  <dd>{formatTimeRange(selected)}</dd>
                  {selected.location ? (
                    <>
                      <dt>Location</dt>
                      <dd>{selected.location}</dd>
                    </>
                  ) : null}
                </dl>
                {selected.description ? <p className="prewrap">{selected.description}</p> : null}
                {selected.registration_url ? (
                  <p>
                    {selected.registration_url.startsWith("mailto:") ? (
                      <a className="btn btn-outline" href={selected.registration_url}>Get Connected</a>
                    ) : (
                      <a className="btn btn-outline" href={selected.registration_url} target="_blank" rel="noreferrer">
                        {/get you connected/i.test(selected.description) ? "Get Connected" : "Register"}
                      </a>
                    )}
                  </p>
                ) : null}
                <div className="modal-actions">
                  <a className="btn" href={googleUrl(selected)} target="_blank" rel="noreferrer">Add to Google Calendar</a>
                  <button className="btn btn-teal" type="button" onClick={() => downloadIcs(selected)}>Add to Apple Calendar</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
