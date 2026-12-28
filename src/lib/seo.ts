import type { Metadata } from "next";
import { CHURCH } from "./church";
import type { EventOccurrence } from "./events";

export const SITE_URL = (process.env.SITE_URL?.trim() || "https://www.thesummitnj.org").replace(/\/$/, "");

export function absolute(path: string) {
  return /^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

export function pageMeta(title: string, description: string, path: string): Metadata {
  return { title, description, alternates: { canonical: absolute(path) } };
}

export const churchSchema = {
  "@context": "https://schema.org",
  "@type": "Church",
  "@id": `${SITE_URL}/#church`,
  name: CHURCH.name,
  url: `${SITE_URL}/`,
  logo: absolute("/images/logo.png"),
  image: absolute("/og.jpg"),
  description: CHURCH.mission,
  telephone: `+1-${CHURCH.phone}`,
  email: CHURCH.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: CHURCH.addressLine,
    addressLocality: "Hackensack",
    addressRegion: "NJ",
    postalCode: "07601",
    addressCountry: "US",
  },
  geo: { "@type": "GeoCoordinates", latitude: CHURCH.lat, longitude: CHURCH.lng },
  sameAs: [CHURCH.facebook, CHURCH.instagram, CHURCH.youtubeChannel],
};

export function eventSchema(event: EventOccurrence) {
  const online = /online|zoom/i.test(event.location);
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    startDate: event.all_day ? event.occurrence_day : event.occurrence_start,
    ...(event.occurrence_end && !event.all_day ? { endDate: event.occurrence_end } : {}),
    ...(event.description ? { description: event.description } : {}),
    ...(event.flyer_url ? { image: absolute(event.flyer_url) } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: online ? "https://schema.org/OnlineEventAttendanceMode" : "https://schema.org/OfflineEventAttendanceMode",
    location: online
      ? { "@type": "VirtualLocation", url: event.registration_url || absolute("/events") }
      : { "@type": "Place", name: CHURCH.name, address: churchSchema.address },
    organizer: { "@id": churchSchema["@id"] },
    url: absolute(`/events?event=${encodeURIComponent(event.occurrence_key)}`),
  };
}

export function pageInfo(title: string, description: string, path: string) {
  return {
    metadata: pageMeta(title, description, path),
    share: { title: `${title} | ${CHURCH.name}`, description, path },
  };
}
