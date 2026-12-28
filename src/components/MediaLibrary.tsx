"use client";

import { useMemo, useState } from "react";

type MediaItem = {
  id: string;
  title: string;
  kind: string;
  speaker: string;
  series: string;
  published_on: string | null;
  youtube_id: string;
  audio_url: string;
  external_url: string;
  description: string;
};

function formatMediaDate(value: string | null) {
  if (!value) return "";
  const raw = String(value);
  const iso = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  if (iso) return iso[1];
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "UTC",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function MediaLibrary({ items }: { items: MediaItem[] }) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const [series, setSeries] = useState("all");

  const seriesOptions = useMemo(
    () => Array.from(new Set(items.map((item) => item.series).filter(Boolean))).sort(),
    [items],
  );

  const filtered = items.filter((item) => {
    const haystack = `${item.title} ${item.speaker} ${item.series}`.toLowerCase();
    return (
      haystack.includes(query.toLowerCase()) &&
      (kind === "all" || item.kind === kind) &&
      (series === "all" || item.series === series)
    );
  });

  return (
    <div>
      <div className="search-bar">
        <label>
          Search
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Title, speaker, or series" />
        </label>
        <label>
          Category
          <select value={kind} onChange={(event) => setKind(event.target.value)}>
            <option value="all">All</option>
            <option value="video">Videos</option>
            <option value="audio">Audio sermons</option>
            <option value="resource">Resources</option>
          </select>
        </label>
        <label>
          Series
          <select value={series} onChange={(event) => setSeries(event.target.value)}>
            <option value="all">All series</option>
            {seriesOptions.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="media-grid">
        {filtered.map((item) => (
          <article className="media-card" key={item.id}>
            {item.youtube_id ? (
              <div className="thumb">
                <img src={`https://i.ytimg.com/vi/${item.youtube_id}/hqdefault.jpg`} alt="" />
              </div>
            ) : (
              <div className="placeholder-art">Audio message</div>
            )}
            <h3>{item.title}</h3>
            <p className="caption">
              {[item.speaker, formatMediaDate(item.published_on), item.series]
                .filter(Boolean)
                .join(" · ")}
            </p>
            {item.youtube_id ? (
              <iframe
                title={item.title}
                src={`https://www.youtube.com/embed/${item.youtube_id}`}
                style={{ width: "100%", aspectRatio: "16 / 9", border: 0 }}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : null}
            {item.audio_url ? <audio controls preload="none" src={item.audio_url} style={{ width: "100%" }} /> : null}
            {item.external_url ? (
              <p>
                <a href={item.external_url}>Open original</a>
              </p>
            ) : null}
          </article>
        ))}
      </div>
      {filtered.length === 0 ? <p>No media matches that search.</p> : null}
    </div>
  );
}
