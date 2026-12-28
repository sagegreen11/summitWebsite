/** Accepts a Canva share, view, edit, or embed link (or pasted embed code) and returns an embeddable view URL. */
export function canvaEmbedUrl(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  const src = /src=["']([^"']+)["']/i.exec(raw)?.[1] ?? raw;
  let url: URL;
  try {
    url = new URL(src.startsWith("www.") ? `https://${src}` : src);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || (url.hostname !== "www.canva.com" && url.hostname !== "canva.com")) return null;
  const match = /^\/design\/([A-Za-z0-9_-]+)(?:\/([A-Za-z0-9_-]+))?\/(view|edit|watch)\/?$/.exec(url.pathname);
  if (!match) return null;
  const [, design, token] = match;
  const path = token ? `/design/${design}/${token}/view` : `/design/${design}/view`;
  return `https://www.canva.com${path}?embed`;
}

export function safeLink(input: string, { allowRelative = true, allowMail = false } = {}): string | null {
  const value = input.trim();
  if (!value) return "";
  if (allowRelative && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) return value;
  if (allowMail && /^(mailto|tel):[^\s]+$/i.test(value)) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function youtubeId(input: string): string | null {
  const value = input.trim();
  if (!value) return "";
  if (/^[A-Za-z0-9_-]{11}$/.test(value)) return value;
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\.|^m\./, "");
    let id = "";
    if (host === "youtu.be") id = url.pathname.slice(1);
    else if (host === "youtube.com" || host === "youtube-nocookie.com") {
      id = url.searchParams.get("v") ?? /^\/(?:embed|live|shorts)\/([^/]+)/.exec(url.pathname)?.[1] ?? "";
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}
