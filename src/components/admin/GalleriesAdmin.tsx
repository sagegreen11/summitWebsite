"use client";

import { useState } from "react";
import type { GalleryPhoto } from "@/lib/content";
import { api, Check, confirmDelete, Field, ImagePicker, Loading, uploadImage, useAction, useData } from "./ui";

type Gallery = { id: string; year: number; title: string; published: boolean; photos: GalleryPhoto[] };

function PhotoEditor({ photo, index, count, move, reload }: { photo: GalleryPhoto; index: number; count: number; move: (dir: number) => void; reload: () => Promise<void> }) {
  const { busy, run } = useAction();
  const [image, setImage] = useState(photo.image_url);
  const [caption, setCaption] = useState(photo.caption);
  const [date, setDate] = useState(photo.taken_on ?? "");
  const [alt, setAlt] = useState(photo.alt_text ?? "");
  const save = (next = image) =>
    run(async () => {
      await api("galleries", "PUT", { kind: "photo", id: photo.id, image_url: next, caption, taken_on: date, alt_text: alt });
      await reload();
    }, "Photo saved.");
  return (
    <article className="admin-card stack">
      <ImagePicker label={`Photo ${index + 1}`} value={image} onChange={(url) => { setImage(url); void save(url); }} />
      <Field label="Caption"><input value={caption} maxLength={300} onChange={(e) => setCaption(e.target.value)} /></Field>
      <Field label="Date (optional)"><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
      <Field label="Image description (for screen readers)"><input value={alt} maxLength={300} onChange={(e) => setAlt(e.target.value)} /></Field>
      <div className="row-actions">
        <button className="btn btn-small" type="button" disabled={busy} onClick={() => save()}>Save</button>
        <button className="btn btn-outline btn-small" type="button" disabled={index === 0} onClick={() => move(-1)} aria-label={`Move photo ${index + 1} earlier`}>← Earlier</button>
        <button className="btn btn-outline btn-small" type="button" disabled={index === count - 1} onClick={() => move(1)} aria-label={`Move photo ${index + 1} later`}>Later →</button>
        <button className="btn btn-danger btn-small" type="button" disabled={busy}
          onClick={() => confirmDelete("this photo") && run(async () => { await api(`galleries?photo=${photo.id}`, "DELETE"); await reload(); }, "Photo deleted.")}>
          Delete
        </button>
      </div>
    </article>
  );
}

function GalleryEditor({ gallery, reload }: { gallery: Gallery; reload: () => Promise<void> }) {
  const { busy, run } = useAction();
  const [title, setTitle] = useState(gallery.title);
  const [year, setYear] = useState(String(gallery.year));
  const [published, setPublished] = useState(gallery.published);
  const [progress, setProgress] = useState("");
  const [batchDate, setBatchDate] = useState("");

  const reorder = (from: number, to: number) => {
    if (from === to || to < 0 || to >= gallery.photos.length) return;
    const ids = gallery.photos.map((p) => p.id);
    const [moved] = ids.splice(from, 1);
    ids.splice(to, 0, moved);
    void run(async () => {
      await api("galleries", "PUT", { action: "reorder", gallery_id: gallery.id, ids });
      await reload();
    }, "Order saved.");
  };

  async function uploadMany(files: File[]) {
    await run(async () => {
      const urls: string[] = [];
      try {
        for (const [i, file] of files.entries()) {
          setProgress(`Uploading ${i + 1} of ${files.length}…`);
          urls.push(await uploadImage(file));
        }
      } finally {
        if (urls.length) await api("galleries", "POST", { action: "photos", gallery_id: gallery.id, image_urls: urls, taken_on: batchDate });
        setProgress("");
        await reload();
      }
    }, `${files.length} photo${files.length === 1 ? "" : "s"} added.`);
  }

  return (
    <div className="stack">
      <form className="admin-card form wide" onSubmit={(e) => { e.preventDefault(); void run(async () => { await api("galleries", "PUT", { id: gallery.id, title, year, published }); await reload(); }, "Gallery saved."); }}>
        <div className="admin-grid">
          <Field label="Gallery title"><input required value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Field label="Year"><input type="number" required value={year} onChange={(e) => setYear(e.target.value)} /></Field>
        </div>
        <Check label="Published on the website" checked={published} onChange={setPublished} />
        <div className="row-actions">
          <button className="btn" type="submit" disabled={busy}>Save gallery</button>
          <button className="btn btn-danger" type="button" disabled={busy}
            onClick={() => confirmDelete(`the ${gallery.title} gallery and its photos`) && run(async () => { await api(`galleries?id=${gallery.id}`, "DELETE"); await reload(); }, "Gallery deleted.")}>
            Delete gallery
          </button>
        </div>
      </form>
      <div className="admin-card row-actions">
        <label className="btn file-btn">
          {progress || "Upload photos"}
          <input type="file" multiple accept="image/png,image/jpeg,image/webp" disabled={busy}
            onChange={(e) => { const files = Array.from(e.target.files ?? []); e.target.value = ""; if (files.length) void uploadMany(files); }} />
        </label>
        <Field label="Date for new photos (optional)"><input type="date" value={batchDate} onChange={(e) => setBatchDate(e.target.value)} /></Field>
        <span className="help">Select several photos at once. Use Earlier and Later to reorder.</span>
      </div>
      <div className="admin-grid">
        {gallery.photos.map((photo, i) => (
          <PhotoEditor key={photo.id} photo={photo} index={i} count={gallery.photos.length} move={(d) => reorder(i, i + d)} reload={reload} />
        ))}
      </div>
    </div>
  );
}

export function GalleriesAdmin() {
  const { data, reload } = useData<{ galleries: Gallery[] }>("galleries");
  const { busy, run } = useAction();
  const [selected, setSelected] = useState("");
  const [newYear, setNewYear] = useState(String(new Date().getFullYear()));
  if (!data) return <Loading />;
  const gallery = data.galleries.find((g) => g.id === selected) ?? data.galleries[0];
  return (
    <div className="stack">
      <div className="row-actions">
        {data.galleries.map((g) => (
          <button key={g.id} type="button" className={`btn btn-small ${g.id === gallery?.id ? "btn-teal" : "btn-outline"}`} onClick={() => setSelected(g.id)}>
            {g.year}{g.published ? "" : " (draft)"}
          </button>
        ))}
      </div>
      <form className="row-actions" onSubmit={(e) => {
        e.preventDefault();
        void run(async () => {
          const res = await api<{ gallery: { id: string } }>("galleries", "POST", { year: newYear, published: false });
          setSelected(res.gallery.id);
          await reload();
        }, "Gallery created as a draft.");
      }}>
        <input type="number" aria-label="New gallery year" value={newYear} onChange={(e) => setNewYear(e.target.value)} style={{ width: 120 }} required />
        <button className="btn btn-outline btn-small" type="submit" disabled={busy}>Create yearly gallery</button>
      </form>
      {gallery ? <GalleryEditor key={gallery.id} gallery={gallery} reload={reload} /> : <p>No galleries yet.</p>}
    </div>
  );
}
