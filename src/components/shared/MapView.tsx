"use client";

import dynamic from "next/dynamic";

const MapInner = dynamic(() => import("./MapInner"), {
  ssr: false,
  loading: () => (
    <div className="map-wrapper flex h-full w-full items-center justify-center rounded-xl border bg-muted">
      <div className="text-sm text-muted-foreground">Loading map…</div>
    </div>
  ),
});

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  title: string;
  color: string;
  label?: string;
  photoId?: string | null;
  meta?: string;
  href?: string;
}

export function MapView({
  markers, center = [34.6, 72.1], zoom = 8, height = "h-[460px]", onMapClick, interactive = true,
}: {
  markers: MapMarker[];
  center?: [number, number];
  zoom?: number;
  height?: string;
  onMapClick?: (lat: number, lng: number) => void;
  interactive?: boolean;
}) {
  return (
    <div className={`map-wrapper relative overflow-hidden rounded-xl border ${height}`}>
      <MapInner markers={markers} center={center} zoom={zoom} onMapClick={onMapClick} interactive={interactive} />
    </div>
  );
}

export default MapView;
