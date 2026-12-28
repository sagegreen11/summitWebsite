"use client";

import { useEffect, useRef, useState } from "react";
import type { MediaItem } from "@/lib/content";
import { formatMediaDate, MEDIA_KINDS } from "@/lib/mediaKinds";

type Result = { items: MediaItem[]; total: number; page: number; pages: number };
type Facet = { value: string; count: number };

function Video({ item }: { item: MediaItem }) {
  const [playing, setPlaying] = useState(false);
  if (playing) {
    return (
      <iframe
        className="video-frame"
        title={item.title}
        src={`https://www.youtube-nocookie.com/embed/${item.youtube_id}?autoplay=1&rel=0`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  }
  return (
    <button type="button" className="video-frame video-poster" onClick={() => setPlaying(true)} aria-label={`Play ${item.title}`}>
      <img src={item.thumbnail_url || `https://i.ytimg.com/vi/${item.youtube_id}/hqdefault.jpg`} alt="" loading="lazy" />
      <span className="play" aria-hidden="true">▶</span>
    </button>
  );
}

export function MediaCard({ item, audioImage }: { item: MediaItem; audioImage?: string }) {
  const image = item.thumbnail_url || (item.audio_url ? audioImage : "");
  return (
    <article className="media-card">
      {item.youtube_id ? (
        <Video item={item} />
      ) : image ? (
        <div className="thumb"><img src={image} alt="" loading="lazy" /></div>
      ) : (
        <div className="audio-art" aria-hidden="true">{item.audio_url ? "♪" : "✦"}</div>
      )}
      <p className="kicker">{MEDIA_KINDS[item.kind] ?? item.kind}</p>
      <h3>{item.title}</h3>
      <p className="caption">
        {[item.speaker, formatMediaDate(item.published_on), item.series].filter(Boolean).join(" · ")}
      </p>
      {item.description ? <p>{item.description}</p> : null}
      {item.audio_url ? <audio controls preload="none" src={item.audio_url} aria-label={item.title} /> : null}
      {item.external_url ? (
        <p className="media-link">
          <a href={item.external_url} target="_blank" rel="noreferrer">
            {item.youtube_id ? "Watch on YouTube" : item.audio_url ? "Open audio file" : "Open resource"}
          </a>
        </p>
      ) : null}
    </article>
  );
}

export function MediaLibrary({
  initial,
  facets,
  audioImage,
}: {
  initial: Result;
  facets: { kinds: Facet[]; series: Facet[]; speakers: Facet[] };
  audioImage?: string;
}) {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("");
  const [series, setSeries] = useState("");
  const [speaker, setSpeaker] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const first = useRef(true);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    const timer = setTimeout(() => {
      const params = new URLSearchParams({ page: String(page) });
      if (q) params.set("q", q);
      if (kind) params.set("kind", kind);
      if (series) params.set("series", series);
      if (speaker) params.set("speaker", speaker);
      fetch(`/api/media?${params}`, { signal: controller.signal })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
        .then((data: Result) => {
          setResult(data);
          setError("");
          setLoading(false);
        })
        .catch((err: Error) => {
          if (err.name === "AbortError") return;
          setError("Media could not be loaded. Please try again.");
          setLoading(false);
        });
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q, kind, series, speaker, page]);

  const filter = (setter: (v: string) => void) => (value: string) => {
    setter(value);
    setPage(1);
  };
  const go = (next: number) => {
    setPage(next);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div ref={top} className="media-library">
      <div className="search-bar">
        <label>
          Search
          <input type="search" value={q} onChange={(e) => filter(setQ)(e.target.value)} placeholder="Title, speaker, or series" />
        </label>
        <label>
          Category
          <select value={kind} onChange={(e) => filter(setKind)(e.target.value)}>
            <option value="">All categories</option>
            {facets.kinds.map((f) => (
              <option key={f.value} value={f.value}>{MEDIA_KINDS[f.value] ?? f.value} ({f.count})</option>
            ))}
          </select>
        </label>
        {facets.series.length ? (
          <label>
            Series
            <select value={series} onChange={(e) => filter(setSeries)(e.target.value)}>
              <option value="">All series</option>
              {facets.series.map((f) => <option key={f.value} value={f.value}>{f.value}</option>)}
            </select>
          </label>
        ) : null}
        {facets.speakers.length ? (
          <label>
            Speaker
            <select value={speaker} onChange={(e) => filter(setSpeaker)(e.target.value)}>
              <option value="">All speakers</option>
              {facets.speakers.map((f) => <option key={f.value} value={f.value}>{f.value}</option>)}
            </select>
          </label>
        ) : null}
      </div>
      <p className="caption" aria-live="polite">
        {loading ? "Loading…" : `${result.total} ${result.total === 1 ? "result" : "results"}`}
      </p>
      {error ? <p className="error" role="alert">{error}</p> : null}
      <div className={`media-grid${loading ? " is-loading" : ""}`}>
        {result.items.map((item) => <MediaCard key={item.id} item={item} audioImage={audioImage} />)}
      </div>
      {result.items.length === 0 ? <p>No media matches that search.</p> : null}
      {result.pages > 1 ? (
        <nav className="pager" aria-label="Media pages">
          <button className="btn btn-outline" type="button" disabled={result.page <= 1} onClick={() => go(result.page - 1)}>Previous</button>
          <span>Page {result.page} of {result.pages}</span>
          <button className="btn btn-outline" type="button" disabled={result.page >= result.pages} onClick={() => go(result.page + 1)}>Next</button>
        </nav>
      ) : null}
    </div>
  );
}
