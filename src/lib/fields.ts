export type ContentField = { key: string; label: string; group: string; multiline?: boolean };
export type ImageSlot = { key: string; label: string; group: string; fallback: string; alt: string };

export const CONTENT_FIELDS: ContentField[] = [
  { key: "hero_headline", label: "Hero headline", group: "Homepage" },
  { key: "hero_welcome", label: "Hero welcome statement", group: "Homepage", multiline: true },
  { key: "welcome_title", label: "Welcome title", group: "Homepage" },
  { key: "welcome_body", label: "Welcome message", group: "Homepage", multiline: true },
  { key: "year_intro", label: "Year in Review introduction", group: "Homepage", multiline: true },
  { key: "footer_mission", label: "Footer mission statement", group: "Homepage", multiline: true },
  { key: "about_intro", label: "About introduction", group: "About Us", multiline: true },
  { key: "mission", label: "Mission", group: "About Us", multiline: true },
  { key: "vision", label: "Vision", group: "About Us", multiline: true },
  { key: "history", label: "History and background", group: "About Us", multiline: true },
  { key: "pastor_bio", label: "Pastor Duwain and Rhonda Robinson biography", group: "About Us", multiline: true },
  { key: "leadership", label: "Other leadership and staff (one per line: Name | Role)", group: "About Us", multiline: true },
  { key: "beliefs", label: "Statements of faith", group: "About Us", multiline: true },
  { key: "visit_expect", label: "What to expect", group: "Plan Your Visit", multiline: true },
  { key: "service_times", label: "Service times (one per line)", group: "Plan Your Visit", multiline: true },
  { key: "events_intro", label: "Events page introduction", group: "Events", multiline: true },
  { key: "media_intro", label: "Media page introduction", group: "Media", multiline: true },
  { key: "prayer_intro", label: "Prayer introduction", group: "Prayer", multiline: true },
  { key: "prayer_meeting", label: "Prayer meeting information", group: "Prayer", multiline: true },
  { key: "serve_intro", label: "Serve introduction", group: "Serve", multiline: true },
  { key: "serve_next_steps", label: "Serve next steps", group: "Serve", multiline: true },
  { key: "giving_intro", label: "Giving introduction", group: "Giving", multiline: true },
  { key: "giving_body", label: "Giving information", group: "Giving", multiline: true },
];

export const IMAGE_SLOTS: ImageSlot[] = [
  { key: "img_hero", label: "Homepage hero", group: "Homepage", fallback: "/images/church-gathering.jpg", alt: "Members talking together in the sanctuary at The Summit Church" },
  { key: "img_welcome", label: "Homepage welcome", group: "Homepage", fallback: "/images/pastor-duwain.jpg", alt: "Pastor Duwain Robinson" },
  { key: "img_about_mission", label: "About: mission and vision", group: "About Us", fallback: "/images/gallery-core.jpg", alt: "The Summit Church worship team leading music outdoors" },
  { key: "img_about_history", label: "About: history", group: "About Us", fallback: "/images/gallery-family-fun.jpg", alt: "Families playing board games at a Summit Church Family Fun Night" },
  { key: "img_about_pastor", label: "About: Pastor Duwain", group: "About Us", fallback: "/images/pastor-duwain.jpg", alt: "Pastor Duwain Robinson" },
  { key: "img_about_expect", label: "About: what to expect", group: "About Us", fallback: "/images/gallery-easter.jpg", alt: "Children playing games at a Summit Church family event" },
  { key: "img_visit", label: "Plan Your Visit", group: "Plan Your Visit", fallback: "/images/summit-kids-class.jpg", alt: "Children doing crafts in a Summit Kids class" },
  { key: "img_prayer", label: "Prayer page", group: "Prayer", fallback: "/images/2026/03-worship-prayer-oct3.jpg", alt: "A man praying with clasped hands during worship" },
  { key: "img_serve", label: "Serve page", group: "Serve", fallback: "", alt: "Volunteers serving at The Summit Church" },
  { key: "img_giving", label: "Giving page", group: "Giving", fallback: "/images/2026/02-worship-hands-raised-oct3.jpg", alt: "Congregation members standing with raised hands during worship" },
  { key: "img_baptism", label: "Next Steps: baptism", group: "Next Steps", fallback: "/images/baptism.jpg", alt: "A baptism at The Summit Church" },
  { key: "img_event_default", label: "Default event image (events without a flyer)", group: "Events", fallback: "", alt: "Event at The Summit Church" },
  { key: "img_media_audio", label: "Default audio sermon image", group: "Media", fallback: "", alt: "Audio sermon from The Summit Church" },
];

export const CONTENT_KEYS = new Set([
  ...CONTENT_FIELDS.map((f) => f.key),
  ...IMAGE_SLOTS.flatMap((s) => [s.key, `${s.key}_alt`]),
]);
