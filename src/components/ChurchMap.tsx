"use client";

import { useEffect, useRef } from "react";
import { CHURCH } from "@/lib/church";

export function ChurchMap() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: { remove: () => void } | undefined;
    let cancelled = false;
    async function start() {
      const L = await import("leaflet");
      if (!ref.current || cancelled) return;
      const instance = L.map(ref.current, { scrollWheelZoom: false }).setView(
        [CHURCH.lat, CHURCH.lng],
        16,
      );
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(instance);
      const icon = L.divIcon({
        className: "",
        html: '<div style="width:18px;height:18px;border-radius:50%;background:#009FB9;border:3px solid #073D50"></div>',
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });
      L.marker([CHURCH.lat, CHURCH.lng], { icon, title: CHURCH.name })
        .addTo(instance)
        .bindPopup(`${CHURCH.name}<br>${CHURCH.address}`);
      map = instance;
    }
    void start();
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, []);

  return (
    <div
      ref={ref}
      className="map-shell"
      role="region"
      aria-label={`Map of ${CHURCH.name} at ${CHURCH.address}`}
    />
  );
}
