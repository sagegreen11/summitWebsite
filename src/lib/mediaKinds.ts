export const MEDIA_KINDS: Record<string, string> = {
  sermon: "Sermons",
  video: "Videos",
  audio: "Audio sermons",
  meeting: "Meetings",
  study: "Bible study materials",
  resource: "Resources",
};

export function formatMediaDate(value: string | null | undefined) {
  if (!value) return "";
  const [y, m, d] = value.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return "";
  return new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
}
