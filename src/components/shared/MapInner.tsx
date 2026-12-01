"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import leaflet from "leaflet";
import type { MapMarker } from "./MapView";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export default function MapInner({
  markers, center, zoom, onMapClick, interactive = true,
}: {
  markers: MapMarker[];
  center: [number, number];
  zoom: number;
  onMapClick?: (lat: number, lng: number) => void;
  interactive?: boolean;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<leaflet.Map | null>(null);
  const layerRef = useRef<leaflet.LayerGroup | null>(null);
  const clickRef = useRef(onMapClick);
  const tileRef = useRef<leaflet.TileLayer | null>(null);

  useEffect(() => {
    clickRef.current = onMapClick;
  }, [onMapClick]);

  // init map once
  useEffect(() => {
    if (!ref.current || mapRef.current) return;
    const map = leaflet.map(ref.current, {
      center,
      zoom,
      scrollWheelZoom: interactive,
      attributionControl: true,
    });
    map.zoomControl.setPosition("topleft");
    const tiles = leaflet
      .tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      })
      .addTo(map);
    tileRef.current = tiles;
    layerRef.current = leaflet.layerGroup().addTo(map);
    map.on("click", (e: leaflet.LeafletMouseEvent) => {
      clickRef.current?.(e.latlng.lat, e.latlng.lng);
    });
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
     
  }, []);

  // pointer cursor when clickable
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const el = map.getContainer();
    el.style.cursor = onMapClick ? "crosshair" : "";
  }, [onMapClick]);

  // render markers
  useEffect(() => {
    const map = mapRef.current;
    const group = layerRef.current;
    if (!map || !group) return;
    group.clearLayers();
    for (const m of markers) {
      if (m.lat == null || m.lng == null || Number.isNaN(m.lat) || Number.isNaN(m.lng)) continue;
      const label = (m.label ?? "•").slice(0, 3);
      const html = `<div class="gcm-pin"><div class="gcm-pin-inner" style="background:${esc(m.color)}"><span style="font-size:11px;font-weight:700">${esc(label)}</span></div></div>`;
      const icon = leaflet.divIcon({
        className: "gcm-pin",
        html,
        iconSize: [34, 34],
        iconAnchor: [17, 32],
        popupAnchor: [0, -30],
      });
      const photo = m.photoId
        ? `<div style="margin-bottom:6px"><img src="/api/photos/${esc(m.photoId)}" alt="" style="width:210px;height:120px;object-fit:cover;border-radius:8px"/></div>`
        : "";
      const content = `
        <div style="min-width:210px;max-width:230px">
          ${photo}
          <div style="font-weight:800;color:#063B2B;font-size:13px;margin-bottom:2px">${esc(m.title)}</div>
          ${m.meta ? `<div style="color:#5C6B62;font-size:12px;margin-bottom:6px">${esc(m.meta)}</div>` : ""}
          ${m.href ? `<a href="${esc(m.href)}" style="color:#087F5B;font-weight:700;font-size:12px">View details →</a>` : ""}
        </div>`;
      group.addLayer(leaflet.marker([m.lat, m.lng], { icon }).bindPopup(content, { closeButton: true }));
    }
  }, [markers]);

  // fit bounds when markers change a lot
  useEffect(() => {
    const map = mapRef.current;
    if (!map || markers.length === 0) return;
    const valid = markers.filter((m) => m.lat != null && m.lng != null);
    if (valid.length === 0) return;
    if (valid.length === 1) {
      map.setView([valid[0].lat, valid[0].lng], 12);
    } else {
      const bounds = leaflet.latLngBounds(valid.map((m) => [m.lat, m.lng] as [number, number]));
      map.fitBounds(bounds.pad(0.15), { maxZoom: 12 });
    }
  }, [markers]);

  return <div ref={ref} className="h-full w-full" aria-label="Interactive map" />;
}
