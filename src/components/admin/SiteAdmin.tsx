"use client";

import { useEffect, useState } from "react";
import { CONTENT_FIELDS, IMAGE_SLOTS } from "@/lib/fields";
import { api, Check, confirmDelete, Field, ImagePicker, Loading, useAction, useData } from "./ui";

function useContent() {
  const { data, reload } = useData<{ content: Record<string, string> }>("content");
  const [values, setValues] = useState<Record<string, string>>({});
  useEffect(() => { if (data) setValues(data.content); }, [data]);
  const set = (k: string, v: string) => setValues((c) => ({ ...c, [k]: v }));
  return { ready: Boolean(data), values, set, reload };
}

export function ContentAdmin() {
  const { ready, values, set } = useContent();
  const { busy, run } = useAction();
  const groups = Array.from(new Set(CONTENT_FIELDS.map((f) => f.group)));
  const [group, setGroup] = useState(groups[0]);
  if (!ready) return <Loading />;
  const fields = CONTENT_FIELDS.filter((f) => f.group === group);
  return (
    <div className="stack">
      <div className="row-actions">
        {groups.map((g) => (
          <button key={g} type="button" className={`btn btn-small ${g === group ? "btn-teal" : "btn-outline"}`} onClick={() => setGroup(g)}>{g}</button>
        ))}
      </div>
      <form className="admin-card form wide" onSubmit={(e) => {
        e.preventDefault();
        void run(() => api("content", "PUT", { values: Object.fromEntries(fields.map((f) => [f.key, values[f.key] ?? ""])) }), `${group} content saved.`);
      }}>
        {fields.map((f) => (
          <Field key={f.key} label={f.label}>
            {f.multiline
              ? <textarea value={values[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)} />
              : <input value={values[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)} />}
          </Field>
        ))}
        <div><button className="btn" type="submit" disabled={busy}>Save {group}</button></div>
      </form>
    </div>
  );
}

export function ImagesAdmin() {
  const { ready, values, set } = useContent();
  const { busy, run } = useAction();
  if (!ready) return <Loading />;
  const save = (key: string, url: string) =>
    run(() => api("content", "PUT", { values: { [key]: url, [`${key}_alt`]: values[`${key}_alt`] ?? "" } }), "Image saved.");
  return (
    <div className="stack">
      <p>Replace any photo or placeholder on the website. Ministry, event, gallery, media, and serve images are managed in their own sections.</p>
      <div className="admin-grid">
        {IMAGE_SLOTS.map((s) => (
          <div className="admin-card stack" key={s.key}>
            <ImagePicker label={s.label} value={values[s.key] ?? ""} onChange={(url) => { set(s.key, url); void save(s.key, url); }} />
            <Field label="Image description (for screen readers)">
              <input value={values[`${s.key}_alt`] ?? ""} onChange={(e) => set(`${s.key}_alt`, e.target.value)} />
            </Field>
            <div><button className="btn btn-outline btn-small" type="button" disabled={busy} onClick={() => save(s.key, values[s.key] ?? "")}>Save description</button></div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function NotesAdmin() {
  const { data, reload } = useData<{ notes: { key: string; title: string; body: string; resolved: boolean }[] }>("notes");
  const { run } = useAction();
  if (!data) return <Loading />;
  return (
    <div className="stack">
      <p>These notes are only visible to administrators.</p>
      {data.notes.map((n) => (
        <article className={`admin-card${n.resolved ? " resolved" : ""}`} key={n.key}>
          <h3>{n.title}</h3>
          <p>{n.body}</p>
          <Check label="Resolved" checked={n.resolved} onChange={(v) => run(async () => { await api("notes", "PUT", { key: n.key, resolved: v }); await reload(); }, "")} />
        </article>
      ))}
    </div>
  );
}

type Prayer = { id: string; name: string; contact: string; request: string; share_consent: boolean; status: string; created_at: string };
type Volunteer = { id: string; name: string; email: string; phone: string; interest: string; message: string; status: string; created_at: string };
const when = (v: string) => new Date(v).toLocaleString("en-US", { timeZone: "America/New_York", dateStyle: "medium", timeStyle: "short" });

export function SubmissionsAdmin() {
  const { data, reload } = useData<{ prayers: Prayer[]; volunteers: Volunteer[] }>("submissions");
  const { busy, run } = useAction();
  if (!data) return <Loading />;
  const actions = (kind: string, item: { id: string; status: string }) => (
    <div className="row-actions">
      <select aria-label="Status" value={item.status} disabled={busy} style={{ width: "auto" }}
        onChange={(e) => { const status = e.target.value; void run(async () => { await api("submissions", "PUT", { kind, id: item.id, status }); await reload(); }); }}>
        <option value="new">New</option><option value="reviewed">Reviewed</option><option value="archived">Archived</option>
      </select>
      <button className="btn btn-danger btn-small" type="button" disabled={busy}
        onClick={() => confirmDelete("this submission") && run(async () => { await api(`submissions?kind=${kind}&id=${item.id}`, "DELETE"); await reload(); }, "Deleted.")}>Delete</button>
    </div>
  );
  return (
    <div className="stack">
      <h2>Prayer requests</h2>
      {data.prayers.length === 0 ? <p>No prayer requests yet.</p> : null}
      {data.prayers.map((p) => (
        <article className="admin-card" key={p.id}>
          <strong>{p.name || "Anonymous"}</strong> <span className="caption">{when(p.created_at)}</span>
          {p.contact ? <div>{p.contact}</div> : null}
          <p className="prewrap">{p.request}</p>
          <p className="caption">{p.share_consent ? "May be shared with the prayer team." : "Do not share beyond administrators."}</p>
          {actions("prayer", p)}
        </article>
      ))}
      <h2>Volunteer interest</h2>
      {data.volunteers.length === 0 ? <p>No volunteer submissions yet.</p> : null}
      {data.volunteers.map((v) => (
        <article className="admin-card" key={v.id}>
          <strong>{v.name}</strong> <span className="caption">{when(v.created_at)}</span>
          <div><a href={`mailto:${v.email}`}>{v.email}</a>{v.phone ? ` · ${v.phone}` : ""}</div>
          {v.interest ? <div>Interest: {v.interest}</div> : null}
          {v.message ? <p className="prewrap">{v.message}</p> : null}
          {actions("volunteer", v)}
        </article>
      ))}
    </div>
  );
}

export const ROLE_LABELS: Record<string, string> = {
  admin: "Administrator (everything)",
  editor: "Editor (website content only)",
  care: "Care team (prayer and volunteer submissions only)",
};

export function AccountsAdmin({ me }: { me: string }) {
  const { data, reload } = useData<{ accounts: { id: string; email: string; role: string }[] }>("accounts");
  const { busy, run } = useAction();
  if (!data) return <Loading />;
  return (
    <div className="stack">
      {data.accounts.map((a) => (
        <article className="admin-card admin-row" key={a.id}>
          <strong>{a.email}{a.id === me ? " (you)" : ""}</strong>
          <div className="row-actions">
            <select aria-label={`Role for ${a.email}`} value={a.role} disabled={busy} style={{ width: "auto" }}
              onChange={(e) => { const role = e.target.value; void run(async () => { await api("accounts", "PUT", { id: a.id, role }); await reload(); }, "Role updated."); }}>
              {Object.entries(ROLE_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
            <button className="btn btn-outline btn-small" type="button" disabled={busy} onClick={() => {
              const password = window.prompt(`New password for ${a.email} (at least 12 characters)`);
              if (password) void run(() => api("accounts", "PUT", { id: a.id, password }), "Password changed.");
            }}>Reset password</button>
            {a.id !== me ? (
              <button className="btn btn-danger btn-small" type="button" disabled={busy}
                onClick={() => confirmDelete(a.email) && run(async () => { await api(`accounts?id=${a.id}`, "DELETE"); await reload(); }, "Account deleted.")}>Delete</button>
            ) : null}
          </div>
        </article>
      ))}
      <form className="admin-card form wide" onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const body = Object.fromEntries(new FormData(form).entries());
        if (await run(async () => { await api("accounts", "POST", body); await reload(); }, "Account created.")) form.reset();
      }}>
        <h2>Add an account</h2>
        <Field label="Email"><input name="email" type="email" required autoComplete="off" /></Field>
        <Field label="Temporary password" help="At least 12 characters."><input name="password" type="password" minLength={12} required autoComplete="new-password" /></Field>
        <Field label="Role">
          <select name="role" defaultValue="editor">{Object.entries(ROLE_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        </Field>
        <div><button className="btn" type="submit" disabled={busy}>Create account</button></div>
      </form>
    </div>
  );
}

export function BackupsAdmin() {
  const { data, reload } = useData<{ backups: { id: string; created_at: string; created_by: string }[] }>("backups");
  const { busy, run } = useAction();
  if (!data) return <Loading />;
  const restore = (body: object) => {
    if (!window.confirm("Replace all current website content and submissions with this backup? A snapshot of the current site is saved first.")) return;
    void run(async () => { await api("backups", "POST", { action: "restore", ...body }); await reload(); }, "Backup restored.");
  };
  return (
    <div className="stack">
      <div className="admin-card stack">
        <p>Download a full backup, including uploaded images, and keep it somewhere safe. It contains prayer and volunteer submissions.</p>
        <div className="row-actions">
          <a className="btn" href="/api/admin/backups?download=current">Download full backup</a>
          <button className="btn btn-outline" type="button" disabled={busy}
            onClick={() => run(async () => { await api("backups", "POST", { action: "snapshot" }); await reload(); }, "Snapshot saved.")}>Save a snapshot now</button>
          <label className="btn btn-outline file-btn">
            Restore from file
            <input type="file" accept="application/json,.json" disabled={busy} onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              try { restore({ backup: JSON.parse(await file.text()) }); } catch { window.alert("That file could not be read."); }
            }} />
          </label>
        </div>
      </div>
      <h2>Snapshots</h2>
      <p className="caption">A snapshot of website content is saved automatically each day. The 14 most recent are kept.</p>
      {data.backups.map((b) => (
        <article className="admin-card admin-row" key={b.id}>
          <div><strong>{when(b.created_at)}</strong><div className="caption">{b.created_by}</div></div>
          <div className="row-actions">
            <a className="btn btn-outline btn-small" href={`/api/admin/backups?id=${b.id}`}>Download</a>
            <button className="btn btn-outline btn-small" type="button" disabled={busy} onClick={() => restore({ id: b.id })}>Restore</button>
          </div>
        </article>
      ))}
    </div>
  );
}
