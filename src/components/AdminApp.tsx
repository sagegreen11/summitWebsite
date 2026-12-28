"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

type Section =
  | "content"
  | "events"
  | "ministries"
  | "galleries"
  | "media"
  | "serve"
  | "submissions";

async function api(path: string, init?: RequestInit) {
  const response = await fetch(path, init);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

async function uploadFile(file: File) {
  const form = new FormData();
  form.set("file", file);
  const response = await fetch("/api/admin/upload", { method: "POST", body: form });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Upload failed");
  return data.url as string;
}

export function AdminApp() {
  const [section, setSection] = useState<Section>("content");
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/admin/session").then((response) => {
      if (!response.ok) window.location.href = "/admin/login";
      else setReady(true);
    });
  }, []);

  if (!ready) return <p className="wrap section">Checking administrator session…</p>;

  return (
    <div className="admin-shell">
      <aside className="admin-nav">
        <strong>Summit CMS</strong>
        {(
          [
            ["content", "Homepage & pages"],
            ["events", "Events"],
            ["ministries", "Ministries"],
            ["galleries", "Year in Review"],
            ["media", "Media"],
            ["serve", "Serve"],
            ["submissions", "Submissions"],
          ] as Array<[Section, string]>
        ).map(([id, label]) => (
          <button key={id} type="button" onClick={() => setSection(id)}>
            {label}
          </button>
        ))}
        <Link href="/">View website</Link>
        <button
          type="button"
          onClick={async () => {
            await fetch("/api/admin/logout", { method: "POST" });
            window.location.href = "/admin/login";
          }}
        >
          Sign out
        </button>
      </aside>
      <div className="admin-main">
        {message ? <p className="success">{message}</p> : null}
        {section === "content" ? <ContentPanel onSaved={setMessage} /> : null}
        {section === "events" ? <EventsPanel onSaved={setMessage} /> : null}
        {section === "ministries" ? <MinistriesPanel onSaved={setMessage} /> : null}
        {section === "galleries" ? <GalleriesPanel onSaved={setMessage} /> : null}
        {section === "media" ? <MediaPanel onSaved={setMessage} /> : null}
        {section === "serve" ? <ServePanel onSaved={setMessage} /> : null}
        {section === "submissions" ? <SubmissionsPanel /> : null}
      </div>
    </div>
  );
}

function ContentPanel({ onSaved }: { onSaved: (value: string) => void }) {
  const [content, setContent] = useState<Record<string, string>>({});
  useEffect(() => {
    api("/api/admin/content").then((data) => setContent(data.content));
  }, []);
  const keys = Object.keys(content).filter((key) => key !== "seed_version");
  return (
    <div className="stack">
      <h1>Page content</h1>
      {keys.map((key) => (
        <form
          className="panel form"
          key={key}
          onSubmit={async (event) => {
            event.preventDefault();
            const value = String(new FormData(event.currentTarget).get("value") ?? "");
            await api("/api/admin/content", {
              method: "PUT",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ key, value }),
            });
            onSaved(`Saved ${key}`);
          }}
        >
          <label>
            {key}
            <textarea name="value" defaultValue={content[key]} />
          </label>
          <button className="btn" type="submit">Save</button>
        </form>
      ))}
    </div>
  );
}

function EventsPanel({ onSaved }: { onSaved: (value: string) => void }) {
  const [events, setEvents] = useState<Array<Record<string, unknown>>>([]);
  const reload = () => api("/api/admin/events").then((data) => setEvents(data.events));
  useEffect(() => {
    void reload();
  }, []);

  async function save(event: FormEvent<HTMLFormElement>, id?: string) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const file = form.get("flyer");
    let flyer = String(form.get("flyer_url") ?? "");
    if (file instanceof File && file.size > 0) flyer = await uploadFile(file);
    const payload = {
      id,
      title: form.get("title"),
      description: form.get("description"),
      location: form.get("location"),
      starts_at: new Date(String(form.get("starts_at"))).toISOString(),
      ends_at: form.get("ends_at") ? new Date(String(form.get("ends_at"))).toISOString() : "",
      all_day: form.get("all_day") === "on",
      registration_url: form.get("registration_url"),
      flyer_url: flyer,
      canva_url: form.get("canva_url"),
      published: form.get("published") === "on",
      recurrence: form.get("recurrence"),
      recurrence_until: form.get("recurrence_until"),
    };
    const formEl = event.currentTarget;
    await api("/api/admin/events", {
      method: id ? "PUT" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    onSaved("Event saved");
    await reload();
    if (!id) formEl.reset();
  }

  return (
    <div className="stack">
      <h1>Events</h1>
      <form className="panel form" onSubmit={(event) => save(event)}>
        <h2>Create event</h2>
        <EventFields />
        <button className="btn" type="submit">Create event</button>
      </form>
      {events.map((item) => (
        <form className="panel form" key={String(item.id)} onSubmit={(event) => save(event, String(item.id))}>
          <EventFields item={item} />
          <div className="row-actions">
            <button className="btn" type="submit">Save</button>
            <button
              className="btn btn-outline"
              type="button"
              onClick={async () => {
                await api(`/api/admin/events?id=${item.id}`, { method: "DELETE" });
                await reload();
              }}
            >
              Delete
            </button>
          </div>
        </form>
      ))}
    </div>
  );
}

function toLocalInput(value: unknown) {
  if (!value) return "";
  const date = new Date(String(value));
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function EventFields({ item }: { item?: Record<string, unknown> }) {
  return (
    <>
      <label>Title<input name="title" required defaultValue={String(item?.title ?? "")} /></label>
      <label>Description<textarea name="description" defaultValue={String(item?.description ?? "")} /></label>
      <label>Location<input name="location" defaultValue={String(item?.location ?? "")} /></label>
      <label>Starts<input name="starts_at" type="datetime-local" required defaultValue={toLocalInput(item?.starts_at)} /></label>
      <label>Ends<input name="ends_at" type="datetime-local" defaultValue={toLocalInput(item?.ends_at)} /></label>
      <label><input name="all_day" type="checkbox" defaultChecked={Boolean(item?.all_day)} /> Time not listed / all day</label>
      <label>Registration link<input name="registration_url" defaultValue={String(item?.registration_url ?? "")} /></label>
      <label>Flyer URL<input name="flyer_url" defaultValue={String(item?.flyer_url ?? "")} /></label>
      <label>Replace flyer<input name="flyer" type="file" accept="image/png,image/jpeg,image/webp" /></label>
      <label>Canva link<input name="canva_url" defaultValue={String(item?.canva_url ?? "")} /></label>
      <label>Recurrence
        <select name="recurrence" defaultValue={String(item?.recurrence ?? "none")}>
          <option value="none">Does not repeat</option>
          <option value="weekly">Weekly</option>
          <option value="biweekly">Every two weeks</option>
          <option value="monthly">Monthly</option>
        </select>
      </label>
      <label>Repeat until<input name="recurrence_until" type="date" defaultValue={item?.recurrence_until ? String(item.recurrence_until).slice(0, 10) : ""} /></label>
      <label><input name="published" type="checkbox" defaultChecked={item ? Boolean(item.published) : true} /> Published</label>
    </>
  );
}

function MinistriesPanel({ onSaved }: { onSaved: (value: string) => void }) {
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);
  const reload = () => api("/api/admin/ministries").then((data) => setItems(data.ministries));
  useEffect(() => { void reload(); }, []);
  async function save(event: FormEvent<HTMLFormElement>, id?: string) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const file = form.get("image");
    let image = String(form.get("image_url") ?? "");
    if (file instanceof File && file.size > 0) image = await uploadFile(file);
    await api("/api/admin/ministries", {
      method: id ? "PUT" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        id,
        name: form.get("name"),
        slug: form.get("slug"),
        summary: form.get("summary"),
        body: form.get("body"),
        meeting_info: form.get("meeting_info"),
        contact_info: form.get("contact_info"),
        image_url: image,
        connect_url: form.get("connect_url"),
        connect_label: form.get("connect_label"),
        published: form.get("published") === "on",
        sort_order: form.get("sort_order"),
      }),
    });
    onSaved("Ministry saved");
    await reload();
  }
  return (
    <div className="stack">
      <h1>Ministries</h1>
      <form className="panel form" onSubmit={(event) => save(event)}>
        <h2>Add ministry</h2>
        <MinistryFields />
        <button className="btn" type="submit">Add</button>
      </form>
      {items.map((item) => (
        <form className="panel form" key={String(item.id)} onSubmit={(event) => save(event, String(item.id))}>
          <MinistryFields item={item} />
          <div className="row-actions">
            <button className="btn" type="submit">Save</button>
            <button className="btn btn-outline" type="button" onClick={async () => { await api(`/api/admin/ministries?id=${item.id}`, { method: "DELETE" }); await reload(); }}>Delete</button>
          </div>
        </form>
      ))}
    </div>
  );
}

function MinistryFields({ item }: { item?: Record<string, unknown> }) {
  return (
    <>
      <label>Name<input name="name" required defaultValue={String(item?.name ?? "")} /></label>
      <label>Slug<input name="slug" defaultValue={String(item?.slug ?? "")} /></label>
      <label>Summary<textarea name="summary" defaultValue={String(item?.summary ?? "")} /></label>
      <label>Body<textarea name="body" defaultValue={String(item?.body ?? "")} /></label>
      <label>Meeting information<textarea name="meeting_info" defaultValue={String(item?.meeting_info ?? "")} /></label>
      <label>Contact<input name="contact_info" defaultValue={String(item?.contact_info ?? "")} /></label>
      <label>Image URL<input name="image_url" defaultValue={String(item?.image_url ?? "")} /></label>
      <label>Upload image<input name="image" type="file" accept="image/png,image/jpeg,image/webp" /></label>
      <label>Connect URL<input name="connect_url" defaultValue={String(item?.connect_url ?? "")} /></label>
      <label>Connect label<input name="connect_label" defaultValue={String(item?.connect_label ?? "Get Connected")} /></label>
      <label>Sort order<input name="sort_order" type="number" defaultValue={Number(item?.sort_order ?? 0)} /></label>
      <label><input name="published" type="checkbox" defaultChecked={item ? Boolean(item.published) : true} /> Published</label>
    </>
  );
}

function GalleriesPanel({ onSaved }: { onSaved: (value: string) => void }) {
  const [galleries, setGalleries] = useState<Array<Record<string, unknown>>>([]);
  const [photos, setPhotos] = useState<Array<Record<string, unknown>>>([]);
  const reload = () => api("/api/admin/galleries").then((data) => { setGalleries(data.galleries); setPhotos(data.photos); });
  useEffect(() => { void reload(); }, []);
  return (
    <div className="stack">
      <h1>Year in Review</h1>
      <form
        className="panel form"
        onSubmit={async (event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          await api("/api/admin/galleries", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ year: form.get("year"), title: form.get("title"), published: form.get("published") === "on" }),
          });
          onSaved("Gallery created");
          event.currentTarget.reset();
          await reload();
        }}
      >
        <label>Year<input name="year" type="number" required /></label>
        <label>Title<input name="title" /></label>
        <label><input name="published" type="checkbox" /> Published</label>
        <button className="btn" type="submit">Create gallery</button>
      </form>
      {galleries.map((gallery) => (
        <section className="panel stack" key={String(gallery.id)}>
          <form
            className="form"
            onSubmit={async (event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              await api("/api/admin/galleries", {
                method: "PUT",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                  id: gallery.id,
                  year: form.get("year"),
                  title: form.get("title"),
                  published: form.get("published") === "on",
                  sort_order: gallery.sort_order,
                }),
              });
              onSaved("Gallery saved");
              await reload();
            }}
          >
            <label>Year<input name="year" type="number" defaultValue={Number(gallery.year)} /></label>
            <label>Title<input name="title" defaultValue={String(gallery.title)} /></label>
            <label><input name="published" type="checkbox" defaultChecked={Boolean(gallery.published)} /> Published</label>
            <div className="row-actions">
              <button className="btn" type="submit">Save gallery</button>
              <button className="btn btn-outline" type="button" onClick={async () => { await api(`/api/admin/galleries?id=${gallery.id}`, { method: "DELETE" }); await reload(); }}>Delete gallery</button>
            </div>
          </form>
          <form
            className="form"
            onSubmit={async (event) => {
              event.preventDefault();
              const form = event.currentTarget;
              const files = (form.elements.namedItem("images") as HTMLInputElement).files;
              if (!files) return;
              let order = photos.filter((photo) => photo.gallery_id === gallery.id).length;
              for (const file of Array.from(files)) {
                order += 1;
                const url = await uploadFile(file);
                await api("/api/admin/galleries", {
                  method: "POST",
                  headers: { "content-type": "application/json" },
                  body: JSON.stringify({ action: "photo", gallery_id: gallery.id, image_url: url, caption: "", sort_order: order }),
                });
              }
              onSaved("Photographs uploaded");
              form.reset();
              await reload();
            }}
          >
            <label>Upload photographs<input name="images" type="file" accept="image/png,image/jpeg,image/webp" multiple /></label>
            <button className="btn" type="submit">Upload</button>
          </form>
          {photos.filter((photo) => photo.gallery_id === gallery.id).map((photo) => (
            <form
              className="form"
              key={String(photo.id)}
              onSubmit={async (event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                const file = form.get("image");
                let image = String(form.get("image_url") ?? "");
                if (file instanceof File && file.size > 0) image = await uploadFile(file);
                await api("/api/admin/galleries", {
                  method: "PUT",
                  headers: { "content-type": "application/json" },
                  body: JSON.stringify({
                    kind: "photo",
                    id: photo.id,
                    image_url: image,
                    caption: form.get("caption"),
                    taken_on: form.get("taken_on"),
                    sort_order: form.get("sort_order"),
                  }),
                });
                onSaved("Photo saved");
                await reload();
              }}
            >
              {photo.image_url ? <img src={String(photo.image_url)} alt="" style={{ maxHeight: 140 }} /> : <div className="placeholder-art">Placeholder</div>}
              <label>Caption<input name="caption" defaultValue={String(photo.caption ?? "")} /></label>
              <label>Date<input name="taken_on" type="date" defaultValue={photo.taken_on ? String(photo.taken_on).slice(0, 10) : ""} /></label>
              <label>Order<input name="sort_order" type="number" defaultValue={Number(photo.sort_order ?? 0)} /></label>
              <label>Image URL<input name="image_url" defaultValue={String(photo.image_url ?? "")} /></label>
              <label>Replace image<input name="image" type="file" accept="image/png,image/jpeg,image/webp" /></label>
              <div className="row-actions">
                <button className="btn" type="submit">Save photo</button>
                <button className="btn btn-outline" type="button" onClick={async () => { await api(`/api/admin/galleries?photo=${photo.id}`, { method: "DELETE" }); await reload(); }}>Delete photo</button>
              </div>
            </form>
          ))}
        </section>
      ))}
    </div>
  );
}

function MediaPanel({ onSaved }: { onSaved: (value: string) => void }) {
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);
  const reload = () => api("/api/admin/media").then((data) => setItems(data.media));
  useEffect(() => { void reload(); }, []);
  async function save(event: FormEvent<HTMLFormElement>, id?: string) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await api("/api/admin/media", {
      method: id ? "PUT" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        id,
        title: form.get("title"),
        kind: form.get("kind"),
        speaker: form.get("speaker"),
        series: form.get("series"),
        published_on: form.get("published_on"),
        youtube_id: form.get("youtube_id"),
        audio_url: form.get("audio_url"),
        external_url: form.get("external_url"),
        description: form.get("description"),
        published: form.get("published") === "on",
      }),
    });
    onSaved("Media saved");
    await reload();
  }
  return (
    <div className="stack">
      <h1>Media</h1>
      <form className="panel form" onSubmit={(event) => save(event)}>
        <MediaFields />
        <button className="btn" type="submit">Add media</button>
      </form>
      {items.map((item) => (
        <form className="panel form" key={String(item.id)} onSubmit={(event) => save(event, String(item.id))}>
          <MediaFields item={item} />
          <div className="row-actions">
            <button className="btn" type="submit">Save</button>
            <button className="btn btn-outline" type="button" onClick={async () => { await api(`/api/admin/media?id=${item.id}`, { method: "DELETE" }); await reload(); }}>Delete</button>
          </div>
        </form>
      ))}
    </div>
  );
}

function MediaFields({ item }: { item?: Record<string, unknown> }) {
  return (
    <>
      <label>Title<input name="title" required defaultValue={String(item?.title ?? "")} /></label>
      <label>Kind
        <select name="kind" defaultValue={String(item?.kind ?? "video")}>
          <option value="video">Video</option>
          <option value="audio">Audio</option>
          <option value="resource">Resource</option>
        </select>
      </label>
      <label>Speaker<input name="speaker" defaultValue={String(item?.speaker ?? "")} /></label>
      <label>Series<input name="series" defaultValue={String(item?.series ?? "")} /></label>
      <label>Publication date<input name="published_on" type="date" defaultValue={item?.published_on ? String(item.published_on).slice(0, 10) : ""} /></label>
      <label>YouTube ID<input name="youtube_id" defaultValue={String(item?.youtube_id ?? "")} /></label>
      <label>Audio URL<input name="audio_url" defaultValue={String(item?.audio_url ?? "")} /></label>
      <label>Original link<input name="external_url" defaultValue={String(item?.external_url ?? "")} /></label>
      <label>Description<textarea name="description" defaultValue={String(item?.description ?? "")} /></label>
      <label><input name="published" type="checkbox" defaultChecked={item ? Boolean(item.published) : true} /> Published</label>
    </>
  );
}

function ServePanel({ onSaved }: { onSaved: (value: string) => void }) {
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);
  const reload = () => api("/api/admin/serve").then((data) => setItems(data.opportunities));
  useEffect(() => { void reload(); }, []);
  async function save(event: FormEvent<HTMLFormElement>, id?: string) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await api("/api/admin/serve", {
      method: id ? "PUT" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        id,
        title: form.get("title"),
        description: form.get("description"),
        image_url: form.get("image_url"),
        published: form.get("published") === "on",
        sort_order: form.get("sort_order"),
      }),
    });
    onSaved("Opportunity saved");
    await reload();
  }
  return (
    <div className="stack">
      <h1>Serve opportunities</h1>
      <p>Only publish opportunities the church has confirmed.</p>
      <form className="panel form" onSubmit={(event) => save(event)}>
        <label>Title<input name="title" required /></label>
        <label>Description<textarea name="description" /></label>
        <label>Image URL<input name="image_url" /></label>
        <label>Sort order<input name="sort_order" type="number" defaultValue={0} /></label>
        <label><input name="published" type="checkbox" /> Published</label>
        <button className="btn" type="submit">Add opportunity</button>
      </form>
      {items.map((item) => (
        <form className="panel form" key={String(item.id)} onSubmit={(event) => save(event, String(item.id))}>
          <label>Title<input name="title" defaultValue={String(item.title)} /></label>
          <label>Description<textarea name="description" defaultValue={String(item.description ?? "")} /></label>
          <label>Image URL<input name="image_url" defaultValue={String(item.image_url ?? "")} /></label>
          <label>Sort order<input name="sort_order" type="number" defaultValue={Number(item.sort_order ?? 0)} /></label>
          <label><input name="published" type="checkbox" defaultChecked={Boolean(item.published)} /> Published</label>
          <div className="row-actions">
            <button className="btn" type="submit">Save</button>
            <button className="btn btn-outline" type="button" onClick={async () => { await api(`/api/admin/serve?id=${item.id}`, { method: "DELETE" }); await reload(); }}>Delete</button>
          </div>
        </form>
      ))}
    </div>
  );
}

function SubmissionsPanel() {
  const [prayers, setPrayers] = useState<Array<Record<string, unknown>>>([]);
  const [volunteers, setVolunteers] = useState<Array<Record<string, unknown>>>([]);
  const [loaded, setLoaded] = useState(false);
  const reload = () => api("/api/admin/submissions").then((data) => { setPrayers(data.prayers); setVolunteers(data.volunteers); setLoaded(true); });
  useEffect(() => { void reload(); }, []);
  return (
    <div className="stack">
      <h1>Private submissions</h1>
      <h2>Prayer requests</h2>
      {!loaded ? <p>Loading submissions…</p> : null}
      {loaded && prayers.length === 0 ? <p>No prayer requests yet.</p> : null}
      {prayers.map((item) => (
        <article className="panel" key={String(item.id)}>
          <p><strong>{String(item.name || "Anonymous")}</strong> · {String(item.status)}</p>
          <p>{String(item.request)}</p>
          <p className="caption">{String(item.contact || "No contact")} · share consent: {item.share_consent ? "yes" : "no"}</p>
          <button className="btn btn-outline" type="button" onClick={async () => { await api("/api/admin/submissions", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "prayer", id: item.id, status: "reviewed" }) }); await reload(); }}>Mark reviewed</button>
        </article>
      ))}
      <h2>Volunteer interest</h2>
      {loaded && volunteers.length === 0 ? <p>No volunteer forms yet.</p> : null}
      {volunteers.map((item) => (
        <article className="panel" key={String(item.id)}>
          <p><strong>{String(item.name)}</strong> · {String(item.email)} · {String(item.status)}</p>
          <p>{String(item.interest)} {String(item.message)}</p>
          <button className="btn btn-outline" type="button" onClick={async () => { await api("/api/admin/submissions", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "volunteer", id: item.id, status: "reviewed" }) }); await reload(); }}>Mark reviewed</button>
        </article>
      ))}
    </div>
  );
}
