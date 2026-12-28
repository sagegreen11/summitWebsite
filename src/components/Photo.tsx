import type { ContentMap, GalleryPhoto } from "@/lib/content";
import { IMAGE_SLOTS } from "@/lib/fields";
import { formatMediaDate } from "@/lib/mediaKinds";

export function slot(content: ContentMap, key: string) {
  const def = IMAGE_SLOTS.find((s) => s.key === key);
  return { src: content[key] ?? def?.fallback ?? "", alt: content[`${key}_alt`] || def?.alt || "" };
}

export function Photo({ src, alt, eager = false }: { src: string; alt: string; eager?: boolean }) {
  if (!src) return <div className="placeholder-art" role="img" aria-label={alt}><span aria-hidden="true" className="placeholder-mark" /></div>;
  return <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" />;
}

export function SlotPhoto({ content, name, eager }: { content: ContentMap; name: string; eager?: boolean }) {
  const { src, alt } = slot(content, name);
  return <Photo src={src} alt={alt} eager={eager} />;
}

export function MemoryGrid({ photos, year }: { photos: GalleryPhoto[]; year: number }) {
  return (
    <div className="memory-grid">
      {photos.map((photo) => {
        const caption = [photo.caption, formatMediaDate(photo.taken_on)].filter(Boolean).join(" · ");
        return (
          <figure className="memory-card frame" key={photo.id}>
            <Photo src={photo.image_url} alt={photo.alt_text || photo.caption || `A memory from ${year} at The Summit Church`} />
            {caption ? <figcaption className="caption">{caption}</figcaption> : null}
          </figure>
        );
      })}
    </div>
  );
}
