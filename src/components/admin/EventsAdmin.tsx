"use client";

import { useState } from "react";
import { CHURCH } from "@/lib/church";
import { dayKey, expandEvents, formatKey, formatShortDate, formatEventTime, RECURRENCES, toChurchInput, type EventRow } from "@/lib/events";
import { canvaEmbedUrl } from "@/lib/links";
import { api, Check, confirmDelete, Field, ImagePicker, Loading, useAction, useData } from "./ui";

const REPEAT_LABELS: Record<string, string> = {
  none: "Does not repeat",
  weekly: "Every week",
  biweekly: "Every two weeks",
  monthly: "Every month on the same date",
  monthly_weekday: "Every month on the same weekday (e.g. third Saturday)",
};

type Draft = {
  id?: string;
  title: string;
  description: string;
  location: string;
  starts_at: string;
  ends_at: string;
  all_day: boolean;
  registration_url: string;
  flyer_url: string;
  canva_url: string;
  published: boolean;
  recurrence: string;
  recurrence_until: string;
};

function blank(): Draft {
  const today = dayKey(new Date());
  return {
    title: "", description: "", location: CHURCH.address, starts_at: `${today}T10:00`, ends_at: `${today}T11:00`,
    all_day: false, registration_url: "", flyer_url: "", canva_url: "", published: true, recurrence: "none", recurrence_until: "",
  };
}

function toDraft(e: EventRow): Draft {
  return {
    id: e.id, title: e.title, description: e.description, location: e.location,
    starts_at: toChurchInput(e.starts_at), ends_at: toChurchInput(e.ends_at), all_day: e.all_day,
    registration_url: e.registration_url, flyer_url: e.flyer_url, canva_url: e.canva_url, published: e.published,
    recurrence: e.recurrence, recurrence_until: e.recurrence_until ? String(e.recurrence_until) : "",
  };
}

export function EventsAdmin() {
  const { data, reload } = useData<{ events: EventRow[] }>("events");
  const { busy, run } = useAction();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [skipDay, setSkipDay] = useState("");

  if (!data) return <Loading />;
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => (d ? { ...d, [key]: value } : d));
  const current = draft?.id ? data.events.find((e) => e.id === draft.id) : undefined;

  if (draft) {
    const canva = draft.canva_url ? canvaEmbedUrl(draft.canva_url) : null;
    const now = new Date();
    const upcoming = current && current.recurrence !== "none"
      ? expandEvents([{ ...current, exceptions: [] }], now, new Date(now.getTime() + 120 * 86_400_000)).slice(0, 6)
      : [];
    return (
      <form
        className="admin-card form wide"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await run(() => api("events", draft.id ? "PUT" : "POST", draft), "Event saved.")) {
            setDraft(null);
            await reload();
          }
        }}
      >
        <h2>{draft.id ? "Edit event" : "New event"}</h2>
        <Field label="Title"><input required value={draft.title} onChange={(e) => set("title", e.target.value)} /></Field>
        <Field label="Description"><textarea value={draft.description} onChange={(e) => set("description", e.target.value)} /></Field>
        <Field label="Location"><input value={draft.location} onChange={(e) => set("location", e.target.value)} /></Field>
        <div className="admin-grid">
          <Field label="Starts (Eastern Time)"><input type="datetime-local" required value={draft.starts_at} onChange={(e) => set("starts_at", e.target.value)} /></Field>
          <Field label="Ends (Eastern Time)"><input type="datetime-local" value={draft.ends_at} onChange={(e) => set("ends_at", e.target.value)} /></Field>
        </div>
        <Check label="All-day event" checked={draft.all_day} onChange={(v) => set("all_day", v)} />
        <div className="admin-grid">
          <Field label="Repeat">
            <select value={draft.recurrence} onChange={(e) => set("recurrence", e.target.value)}>
              {RECURRENCES.map((r) => <option key={r} value={r}>{REPEAT_LABELS[r]}</option>)}
            </select>
          </Field>
          {draft.recurrence !== "none" ? (
            <Field label="Repeat until (optional)"><input type="date" value={draft.recurrence_until} onChange={(e) => set("recurrence_until", e.target.value)} /></Field>
          ) : null}
        </div>
        {current && current.recurrence !== "none" ? (
          <fieldset className="stack">
            <legend>Skip individual dates</legend>
            {upcoming.map((o) => {
              const skipped = current.exceptions?.includes(o.occurrence_day);
              return (
                <div className="row-actions" key={o.occurrence_key}>
                  <span>{formatKey(o.occurrence_day, { weekday: "short", month: "short", day: "numeric", year: "numeric" })}{skipped ? " (cancelled)" : ""}</span>
                  <button type="button" className="btn btn-outline btn-small" disabled={busy}
                    onClick={() => run(async () => { await api("events", "PUT", { id: current.id, action: skipped ? "restore" : "skip", day: o.occurrence_day }); await reload(); })}>
                    {skipped ? "Restore" : "Cancel this date"}
                  </button>
                </div>
              );
            })}
            {current.exceptions?.filter((d) => !upcoming.some((o) => o.occurrence_day === d)).map((d) => (
              <div className="row-actions" key={d}>
                <span>{d} (cancelled)</span>
                <button type="button" className="btn btn-outline btn-small" onClick={() => run(async () => { await api("events", "PUT", { id: current.id, action: "restore", day: d }); await reload(); })}>Restore</button>
              </div>
            ))}
            <div className="row-actions">
              <input type="date" aria-label="Date to cancel" value={skipDay} onChange={(e) => setSkipDay(e.target.value)} style={{ width: "auto" }} />
              <button type="button" className="btn btn-outline btn-small" disabled={!skipDay || busy}
                onClick={() => run(async () => { await api("events", "PUT", { id: current.id, action: "skip", day: skipDay }); setSkipDay(""); await reload(); })}>
                Cancel date
              </button>
            </div>
          </fieldset>
        ) : null}
        <Field label="Registration link (optional)"><input type="url" placeholder="https://" value={draft.registration_url} onChange={(e) => set("registration_url", e.target.value)} /></Field>
        <ImagePicker label="Flyer image (PNG, JPG, or WebP)" value={draft.flyer_url} onChange={(v) => set("flyer_url", v)} />
        <Field label="Canva link (optional)" help="Paste a Canva share link or embed code. The design must be shared publicly. An uploaded flyer image is shown first when both are set.">
          <input value={draft.canva_url} placeholder="https://www.canva.com/design/…/view" onChange={(e) => set("canva_url", e.target.value)} />
        </Field>
        {draft.canva_url && !canva ? <p className="error">That doesn&apos;t look like a Canva design link.</p> : null}
        {canva ? <iframe className="canva-frame" title="Canva preview" src={canva} loading="lazy" /> : null}
        <Check label="Published" checked={draft.published} onChange={(v) => set("published", v)} />
        <div className="row-actions">
          <button className="btn" type="submit" disabled={busy}>Save event</button>
          <button className="btn btn-outline" type="button" onClick={() => setDraft(null)}>Cancel</button>
        </div>
      </form>
    );
  }

  return (
    <div className="stack">
      <div><button className="btn" type="button" onClick={() => setDraft(blank())}>New event</button></div>
      {data.events.map((e) => {
        const start = new Date(e.starts_at).toISOString();
        return (
          <article className="admin-card admin-row" key={e.id}>
            <div>
              <strong>{e.title}</strong> {e.published ? null : <span className="badge">Draft</span>}
              <div className="caption">
                {formatShortDate(start)} · {formatEventTime(start, e.all_day)}
                {e.recurrence !== "none" ? ` · ${REPEAT_LABELS[e.recurrence]}` : ""}
              </div>
            </div>
            <div className="row-actions">
              <button className="btn btn-outline btn-small" type="button" onClick={() => setDraft(toDraft(e))}>Edit</button>
              <button className="btn btn-outline btn-small" type="button" disabled={busy}
                onClick={() => run(async () => { await api("events", "PUT", { id: e.id, action: "publish", published: !e.published }); await reload(); })}>
                {e.published ? "Unpublish" : "Publish"}
              </button>
              <button className="btn btn-danger btn-small" type="button" disabled={busy}
                onClick={() => confirmDelete(e.title) && run(async () => { await api(`events?id=${e.id}`, "DELETE"); await reload(); }, "Event deleted.")}>
                Delete
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
