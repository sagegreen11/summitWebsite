"use client";

import { useEffect, useMemo, useState } from "react";
import {
  formatEventDate,
  formatEventTime,
  type EventOccurrence,
} from "@/lib/events";

type View = "day" | "week" | "month";

function startOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function nyParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function googleUrl(event: EventOccurrence) {
  const start = new Date(event.occurrence_start);
  const end = event.occurrence_end ? new Date(event.occurrence_end) : new Date(start.getTime() + 60 * 60 * 1000);
  const stamp = (date: Date) =>
    date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${stamp(start)}/${stamp(end)}`,
    details: event.description,
    location: event.location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function downloadIcs(event: EventOccurrence) {
  const start = new Date(event.occurrence_start);
  const end = event.occurrence_end ? new Date(event.occurrence_end) : new Date(start.getTime() + 60 * 60 * 1000);
  const stamp = (date: Date) =>
    date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//The Summit Church//Events//EN",
    "BEGIN:VEVENT",
    `UID:${event.occurrence_key}@thesummitnj.org`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${event.title.replace(/\n/g, " ")}`,
    `DESCRIPTION:${event.description.replace(/\n/g, "\\n")}`,
    `LOCATION:${event.location}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const blob = new Blob([ics], { type: "text/calendar" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${event.title.replace(/[^\w]+/g, "-")}.ics`;
  link.click();
  URL.revokeObjectURL(url);
}

function canvaEmbed(url: string) {
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.endsWith("canva.com")) return null;
    return url;
  } catch {
    return null;
  }
}

export function CalendarApp({ initialDate, initialEventId }: { initialDate?: string; initialEventId?: string }) {
  const [view, setView] = useState<View>("month");
  const [cursor, setCursor] = useState(() => startOfDay(initialDate ? new Date(initialDate) : new Date()));
  const [events, setEvents] = useState<EventOccurrence[]>([]);
  const [selected, setSelected] = useState<EventOccurrence | null>(null);
  const [error, setError] = useState("");

  const range = useMemo(() => {
    if (view === "day") {
      const start = startOfDay(cursor);
      return { start, end: addDays(start, 1) };
    }
    if (view === "week") {
      const start = addDays(startOfDay(cursor), -cursor.getDay());
      return { start, end: addDays(start, 7) };
    }
    const start = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const gridStart = addDays(start, -start.getDay());
    return { start: gridStart, end: addDays(gridStart, 42) };
  }, [cursor, view]);

  useEffect(() => {
    const params = new URLSearchParams({
      from: range.start.toISOString(),
      to: range.end.toISOString(),
    });
    fetch(`/api/events?${params.toString()}`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load events");
        return response.json();
      })
      .then((data: { events: EventOccurrence[] }) => {
        setEvents(data.events);
        setError("");
        if (initialEventId) {
          const match = data.events.find((event) => event.id === initialEventId);
          if (match) setSelected(match);
        }
      })
      .catch(() => setError("Events could not be loaded."));
  }, [range.start, range.end, initialEventId]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setSelected(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const label =
    view === "month"
      ? cursor.toLocaleDateString("en-US", { month: "long", year: "numeric" })
      : view === "week"
        ? `Week of ${range.start.toLocaleDateString("en-US", { month: "long", day: "numeric" })}`
        : cursor.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

  function shift(direction: number) {
    if (view === "day") setCursor(addDays(cursor, direction));
    else if (view === "week") setCursor(addDays(cursor, direction * 7));
    else setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + direction, 1));
  }

  const dayEvents = events.filter((event) => nyParts(new Date(event.occurrence_start)) === nyParts(cursor));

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
        <strong>{label}</strong>
        <div className="view-switch">
          <button type="button" onClick={() => shift(-1)}>Previous</button>
          <button type="button" onClick={() => setCursor(startOfDay(new Date()))}>Today</button>
          <button type="button" onClick={() => shift(1)}>Next</button>
        </div>
      </div>
      {error ? <p className="error">{error}</p> : null}

      {view === "month" ? (
        <div className="month-grid" role="grid" aria-label="Month calendar">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div className="dow" key={day}>{day}</div>
          ))}
          {Array.from({ length: 42 }, (_, index) => {
            const date = addDays(range.start, index);
            const key = nyParts(date);
            const inMonth = date.getMonth() === cursor.getMonth();
            const items = events.filter((event) => nyParts(new Date(event.occurrence_start)) === key);
            return (
              <div className={`month-cell${inMonth ? "" : " muted"}`} key={key + index}>
                <button
                  className="daynum"
                  type="button"
                  onClick={() => {
                    setCursor(startOfDay(date));
                    setView("day");
                  }}
                >
                  {date.getDate()}
                </button>
                {items.slice(0, 3).map((event) => (
                  <button className="event-pill" type="button" key={event.occurrence_key} onClick={() => setSelected(event)}>
                    {event.title}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      ) : null}

      {view === "week" ? (
        <div className="week-grid">
          {Array.from({ length: 7 }, (_, index) => {
            const date = addDays(range.start, index);
            const key = nyParts(date);
            const items = events.filter((event) => nyParts(new Date(event.occurrence_start)) === key);
            return (
              <div className="week-col" key={key}>
                <strong>{date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</strong>
                {items.length === 0 ? <p className="caption">No events</p> : null}
                {items.map((event) => (
                  <button className="event-pill" type="button" key={event.occurrence_key} onClick={() => setSelected(event)}>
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
          {dayEvents.length === 0 ? <p>No events are scheduled for this day.</p> : null}
          {dayEvents.map((event) => (
            <button className="panel" type="button" key={event.occurrence_key} onClick={() => setSelected(event)} style={{ textAlign: "left", cursor: "pointer" }}>
              <strong>{event.title}</strong>
              <div className="caption">
                {formatEventTime(event.occurrence_start, event.all_day)}
                {event.occurrence_end ? ` – ${formatEventTime(event.occurrence_end, event.all_day)}` : ""}
              </div>
              <p>{event.description}</p>
            </button>
          ))}
        </div>
      ) : null}

      {selected ? (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button className="btn btn-outline" type="button" onClick={() => setSelected(null)}>
              Close
            </button>
            <h2 id="event-title">{selected.title}</h2>
            <p>{formatEventDate(selected.occurrence_start)}</p>
            <p>
              {formatEventTime(selected.occurrence_start, selected.all_day)}
              {selected.occurrence_end ? ` – ${formatEventTime(selected.occurrence_end, selected.all_day)}` : ""}
            </p>
            <p>{selected.location || "Location not listed"}</p>
            {selected.flyer_url ? (
              <img className="flyer" src={selected.flyer_url} alt={`Flyer for ${selected.title}`} />
            ) : canvaEmbed(selected.canva_url) ? (
              <iframe
                title={`Flyer for ${selected.title}`}
                src={canvaEmbed(selected.canva_url) ?? ""}
                style={{ width: "100%", height: 420, border: 0 }}
              />
            ) : (
              <div className="placeholder-art">No flyer has been uploaded for this event.</div>
            )}
            <p>{selected.description}</p>
            {selected.registration_url ? (
              <p>
                <a href={selected.registration_url}>Register</a>
              </p>
            ) : null}
            <div className="modal-actions">
              <a className="btn" href={googleUrl(selected)} target="_blank" rel="noreferrer">
                Add to Google Calendar
              </a>
              <button className="btn btn-teal" type="button" onClick={() => downloadIcs(selected)}>
                Add to Apple Calendar
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
