"use client";

import { useState } from "react";
import { formatMediaDate, MEDIA_KINDS } from "@/lib/mediaKinds";
import { api, Check, confirmDelete, Field, ImagePicker, Loading, useAction, useData } from "./ui";

type Rec = Record<string, string | number | boolean | null>;
type Spec = { key: string; label: string; type?: "text" | "area" | "image" | "date" | "number" | "check" | "select"; options?: Record<string, string>; help?: string; required?: boolean };

function Editor({ endpoint, noun, spec, initial, onDone }: { endpoint: string; noun: string; spec: Spec[]; initial: Rec; onDone: (saved: boolean) => void }) {
  const [draft, setDraft] = useState<Rec>(initial);
  const { busy, run } = useAction();
  const set = (k: string, v: Rec[string]) => setDraft((d) => ({ ...d, [k]: v }));
  return (
    <form className="admin-card form wide" onSubmit={async (e) => {
      e.preventDefault();
      if (await run(() => api(endpoint, draft.id ? "PUT" : "POST", draft))) onDone(true);
    }}>
      <h2>{draft.id ? `Edit ${noun}` : `New ${noun}`}</h2>
      {spec.map((f) => {
        const v = draft[f.key];
        const text = v === null || v === undefined ? "" : String(v);
        if (f.type === "image") return <ImagePicker key={f.key} label={f.label} value={text} onChange={(u) => set(f.key, u)} />;
        if (f.type === "check") return <Check key={f.key} label={f.label} checked={Boolean(v)} onChange={(c) => set(f.key, c)} />;
        return (
          <Field key={f.key} label={f.label} help={f.help}>
            {f.type === "area" ? (
              <textarea value={text} required={f.required} onChange={(e) => set(f.key, e.target.value)} />
            ) : f.type === "select" ? (
              <select value={text} onChange={(e) => set(f.key, e.target.value)}>
                {Object.entries(f.options ?? {}).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            ) : (
              <input type={f.type ?? "text"} value={text} required={f.required} onChange={(e) => set(f.key, e.target.value)} />
            )}
          </Field>
        );
      })}
      <div className="row-actions">
        <button className="btn" type="submit" disabled={busy}>Save</button>
        <button className="btn btn-outline" type="button" onClick={() => onDone(false)}>Cancel</button>
      </div>
    </form>
  );
}

function List({ endpoint, noun, spec, blank, rows, title, subtitle, reload }: {
  endpoint: string; noun: string; spec: Spec[]; blank: Rec; rows: Rec[]; title: (r: Rec) => string; subtitle: (r: Rec) => string; reload: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Rec | null>(null);
  const { busy, run } = useAction();
  if (editing) return <Editor endpoint={endpoint} noun={noun} spec={spec} initial={editing} onDone={(saved) => { setEditing(null); if (saved) void reload(); }} />;
  return (
    <div className="stack">
      <div><button className="btn" type="button" onClick={() => setEditing(blank)}>New {noun}</button></div>
      {rows.length === 0 ? <p>Nothing here yet.</p> : null}
      {rows.map((r) => (
        <article className="admin-card admin-row" key={String(r.id)}>
          <div>
            <strong>{title(r)}</strong> {r.published ? null : <span className="badge">Draft</span>}
            <div className="caption">{subtitle(r)}</div>
          </div>
          <div className="row-actions">
            <button className="btn btn-outline btn-small" type="button" onClick={() => setEditing(r)}>Edit</button>
            <button className="btn btn-outline btn-small" type="button" disabled={busy}
              onClick={() => run(async () => { await api(endpoint, "PUT", { ...r, published: !r.published }); await reload(); })}>
              {r.published ? "Unpublish" : "Publish"}
            </button>
            <button className="btn btn-danger btn-small" type="button" disabled={busy}
              onClick={() => confirmDelete(title(r)) && run(async () => { await api(`${endpoint}?id=${r.id}`, "DELETE"); await reload(); }, "Deleted.")}>
              Delete
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}

const MINISTRY: Spec[] = [
  { key: "name", label: "Name", required: true },
  { key: "slug", label: "Page address", help: "Leave blank to create one from the name." },
  { key: "summary", label: "Short introduction", type: "area" },
  { key: "body", label: "Full description", type: "area", help: "Separate paragraphs with a blank line." },
  { key: "meeting_info", label: "Meeting information", type: "area", help: "Hidden on the website when blank." },
  { key: "contact_info", label: "Contact information" },
  { key: "image_url", label: "Photo", type: "image" },
  { key: "connect_url", label: "Get Connected link", help: "A web address, a page on this site such as /visit, or mailto:email@example.com." },
  { key: "connect_label", label: "Button label" },
  { key: "sort_order", label: "Display order", type: "number" },
  { key: "published", label: "Published", type: "check" },
];

export function MinistriesAdmin() {
  const { data, reload } = useData<{ ministries: Rec[] }>("ministries");
  if (!data) return <Loading />;
  return <List endpoint="ministries" noun="ministry" spec={MINISTRY} rows={data.ministries} reload={reload}
    blank={{ connect_label: "Get Connected", sort_order: data.ministries.length + 1, published: true }}
    title={(r) => String(r.name)} subtitle={(r) => `/ministries/${r.slug}`} />;
}

const SERVE: Spec[] = [
  { key: "title", label: "Title", required: true },
  { key: "description", label: "Description", type: "area" },
  { key: "image_url", label: "Photo", type: "image" },
  { key: "sort_order", label: "Display order", type: "number" },
  { key: "published", label: "Published", type: "check" },
];

export function ServeAdmin() {
  const { data, reload } = useData<{ opportunities: Rec[] }>("serve");
  if (!data) return <Loading />;
  return <List endpoint="serve" noun="opportunity" spec={SERVE} rows={data.opportunities} reload={reload}
    blank={{ sort_order: data.opportunities.length + 1, published: true }}
    title={(r) => String(r.title)} subtitle={(r) => String(r.description).slice(0, 120)} />;
}

const MEDIA: Spec[] = [
  { key: "title", label: "Title", required: true },
  { key: "kind", label: "Category", type: "select", options: MEDIA_KINDS },
  { key: "speaker", label: "Speaker" },
  { key: "series", label: "Series" },
  { key: "published_on", label: "Date", type: "date" },
  { key: "youtube_id", label: "YouTube link or video ID" },
  { key: "audio_url", label: "Audio file link" },
  { key: "external_url", label: "Original or resource link", help: "Filled in automatically for YouTube and audio when blank." },
  { key: "thumbnail_url", label: "Thumbnail", type: "image" },
  { key: "description", label: "Description", type: "area" },
  { key: "published", label: "Published", type: "check" },
];

export function MediaAdmin() {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("");
  const [page, setPage] = useState(1);
  const { data, reload } = useData<{ items: Rec[]; total: number; page: number; pages: number }>(
    `media?${new URLSearchParams({ q, kind, page: String(page) })}`,
  );
  return (
    <div className="stack">
      <div className="search-bar">
        <Field label="Search"><input type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></Field>
        <Field label="Category">
          <select value={kind} onChange={(e) => { setKind(e.target.value); setPage(1); }}>
            <option value="">All</option>
            {Object.entries(MEDIA_KINDS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </Field>
      </div>
      {!data ? <Loading /> : (
        <>
          <p className="caption">{data.total} items</p>
          <List endpoint="media" noun="media item" spec={MEDIA} rows={data.items} reload={reload}
            blank={{ kind: "sermon", published: true }}
            title={(r) => String(r.title)}
            subtitle={(r) => [MEDIA_KINDS[String(r.kind)], r.speaker, formatMediaDate(r.published_on as string | null)].filter(Boolean).join(" · ")} />
          {data.pages > 1 ? (
            <div className="pager">
              <button className="btn btn-outline btn-small" type="button" disabled={data.page <= 1} onClick={() => setPage(data.page - 1)}>Previous</button>
              <span>Page {data.page} of {data.pages}</span>
              <button className="btn btn-outline btn-small" type="button" disabled={data.page >= data.pages} onClick={() => setPage(data.page + 1)}>Next</button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
