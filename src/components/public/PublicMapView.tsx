"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  MapPin, Sprout, BadgeCheck, RotateCcw, Filter, Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";
import { api, qs, ApiClientError } from "@/lib/client/api";
import { useGeography } from "@/components/shared/GeographySelect";
import { MapView, type MapMarker } from "@/components/shared/MapView";
import { Spinner, EmptyState } from "@/components/shared/Primitives";

interface MapItem {
  id: string;
  code?: string;
  title: string;
  status?: string;
  date: string;
  lat?: number | null;
  lng?: number | null;
  village?: string | null;
  locationDetails?: string | null;
  description?: string;
  participants?: number | null;
  treesPlanted?: number | null;
  wasteCollectedKg?: number | null;
  volunteerHours?: number | null;
  startTime?: string | null;
  endTime?: string | null;
  durationHours?: number | null;
  organizer?: string | null;
  verifiedAt?: string | null;
  treesSurviving?: number | null;
  wasteRecycledKg?: number | null;
  locationsCleaned?: number | null;
  areaCleanedSqm?: number | null;
  awarenessSessions?: number | null;
  campaign?: { title: string } | null;
  category?: { id: string; name: string; color?: string | null } | null;
  district?: { name: string } | null;
  tehsil?: { name: string } | null;
  unionCouncil?: { name: string } | null;
  userName?: string | null;
  photos?: { id: string; type?: string; caption?: string | null }[];
}

interface CategoryOption {
  id: string;
  name: string;
  pillarTitle: string;
}

const PHOTO_TYPE_ORDER = ["BEFORE", "DURING", "AFTER", "OTHER"];

function fmtDate(d: string): string {
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/* ================= Detail dialog (reimplemented locally) ================= */

function MapActivityDetailDialog({
  activityId, open, onOpenChange,
}: {
  activityId: string | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [data, setData] = useState<MapItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [lightbox, setLightbox] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !activityId) return;
    let alive = true;
    Promise.resolve().then(() => {
      if (!alive) return;
      setLoading(true);
      setData(null);
    });
    api.get<unknown>(`/api/public/activities-detail/${activityId}`)
      .then((raw) => {
        if (!alive) return;
        const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
        setData((obj.activity ?? raw) as MapItem);
      })
      .catch((e) => {
        if (!alive) return;
        toast.error(e instanceof ApiClientError ? e.message : "Could not load activity details");
        onOpenChange(false);
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [activityId, open, onOpenChange]);

  const grouped = useMemo(() => {
    const byType = new Map<string, NonNullable<MapItem["photos"]>>();
    for (const p of data?.photos ?? []) {
      const list = byType.get(p.type ?? "OTHER") ?? [];
      list.push(p);
      byType.set(p.type ?? "OTHER", list);
    }
    return PHOTO_TYPE_ORDER.filter((t) => byType.has(t)).map((t) => ({ type: t, photos: byType.get(t)! }));
  }, [data]);

  const impactRows = data ? [
    { label: "Participants", value: data.participants },
    { label: "Trees planted", value: data.treesPlanted },
    { label: "Surviving trees", value: data.treesSurviving },
    { label: "Waste collected (kg)", value: data.wasteCollectedKg != null ? Math.round(data.wasteCollectedKg) : null },
    { label: "Waste recycled (kg)", value: data.wasteRecycledKg != null ? Math.round(data.wasteRecycledKg) : null },
    { label: "Locations cleaned", value: data.locationsCleaned },
    { label: "Area cleaned (m²)", value: data.areaCleanedSqm != null ? Math.round(data.areaCleanedSqm) : null },
    { label: "Awareness sessions", value: data.awarenessSessions },
    { label: "Volunteer hours", value: data.volunteerHours },
  ].filter((r) => r.value != null && Number(r.value) !== 0) : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto custom-scrollbar sm:max-w-3xl">
        {loading && <Spinner />}
        {!loading && data && (
          <>
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2">
                {data.category && (
                  <span
                    className="rounded-full px-2.5 py-1 text-[10px] font-bold text-white"
                    style={{ background: data.category.color ?? "#087F5B" }}
                  >
                    {data.category.name}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-800">
                  <BadgeCheck className="h-3 w-3" /> Verified
                </span>
                {data.code && <span className="text-xs font-mono text-muted-foreground">{data.code}</span>}
              </div>
              <DialogTitle className="mt-1 text-xl leading-snug">{data.title}</DialogTitle>
              <DialogDescription>
                {[data.district?.name, data.tehsil?.name, data.unionCouncil?.name].filter(Boolean).join(" / ")}
                {data.village ? ` — ${data.village}` : ""}
              </DialogDescription>
            </DialogHeader>

            {data.description && (
              <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">{data.description}</p>
            )}

            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4 shrink-0 text-primary" />
                {fmtDate(data.date)}
                {data.startTime ? ` · ${data.startTime}${data.endTime ? `–${data.endTime}` : ""}` : ""}
              </div>
              {data.durationHours != null && (
                <div className="flex items-center gap-2 text-muted-foreground">Duration: {data.durationHours} hours</div>
              )}
              {data.participants != null && (
                <div className="flex items-center gap-2 text-muted-foreground">{data.participants} participants</div>
              )}
              {data.userName && (
                <div className="flex items-center gap-2 text-muted-foreground">Recorded by {data.userName}</div>
              )}
              {data.organizer && (
                <div className="flex items-center gap-2 text-muted-foreground">Organized by {data.organizer}</div>
              )}
              {data.locationDetails && (
                <div className="flex items-center gap-2 text-muted-foreground">{data.locationDetails}</div>
              )}
              {data.lat != null && data.lng != null && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  GPS {Number(data.lat).toFixed(4)}, {Number(data.lng).toFixed(4)}
                </div>
              )}
              {data.campaign?.title && (
                <div className="flex items-center gap-2 text-muted-foreground">Campaign: {data.campaign.title}</div>
              )}
              {data.verifiedAt && (
                <div className="flex items-center gap-2 text-muted-foreground">Verified on {fmtDate(data.verifiedAt)}</div>
              )}
            </div>

            {impactRows.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">Impact measurements</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {impactRows.map((r, i) => (
                    <div key={i} className="rounded-lg border bg-secondary/40 p-2.5">
                      <p className="text-[11px] font-semibold text-muted-foreground">{r.label}</p>
                      <p className="mt-1 text-lg font-extrabold tabular-nums">{r.value?.toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {grouped.map((g) => (
              <div key={g.type}>
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">{g.type} photographs</p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {g.photos.map((p) => (
                    <button
                      key={p.id}
                      className="group relative overflow-hidden rounded-lg border focus-visible:outline-2"
                      onClick={() => setLightbox(`/api/photos/${p.id}`)}
                      aria-label={`Enlarge ${g.type.toLowerCase()} photograph`}
                    >
                      { }
                      <img
                        src={`/api/photos/${p.id}`}
                        alt={p.caption ?? `${g.type} photograph from ${data.title}`}
                        className="h-32 w-full object-cover transition group-hover:scale-[1.03]"
                        loading="lazy"
                      />
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <Dialog open={!!lightbox} onOpenChange={(v) => !v && setLightbox(null)}>
              <DialogContent className="sm:max-w-4xl" aria-describedby={undefined}>
                <DialogTitle className="sr-only">Activity photograph enlarged</DialogTitle>
                <DialogTitle className="sr-only">Photograph — enlarged view</DialogTitle>
                {lightbox && (
                   
                  <img src={lightbox} alt="Activity photograph, enlarged" className="max-h-[80vh] w-full rounded-lg object-contain" />
                )}
              </DialogContent>
            </Dialog>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

/* ================= Main view ================= */

export default function PublicMapView() {
  const { geo } = useGeography();
  const [categoryOptions, setCategoryOptions] = useState<CategoryOption[]>([]);

  // draft filter inputs
  const [districtId, setDistrictId] = useState("ALL");
  const [categoryId, setCategoryId] = useState("ALL");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  // applied filters that trigger fetching
  const [applied, setApplied] = useState({ districtId: "", categoryId: "", from: "", to: "" });

  const [items, setItems] = useState<MapItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  useEffect(() => {
    let alive = true;
    api.get<{ pillars: { id: string; title: string; categories?: { id: string; name: string; active?: boolean }[] }[] }>("/api/pillars")
      .then((d) => {
        if (!alive) return;
        const opts: CategoryOption[] = [];
        for (const p of d.pillars ?? []) {
          for (const c of p.categories ?? []) {
            if (c.active === false) continue;
            opts.push({ id: c.id, name: c.name, pillarTitle: p.title });
          }
        }
        setCategoryOptions(opts);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const load = useCallback(() => {
    let alive = true;
    const cleanup = () => {
      alive = false;
    };
    return Promise.resolve().then(() => {
      if (!alive) return;
      setLoading(true);
      return api
        .get<{ items: MapItem[] }>(
          `/api/map${qs({
            districtId: applied.districtId || undefined,
            categoryId: applied.categoryId || undefined,
            from: applied.from || undefined,
            to: applied.to || undefined,
          })}`
        )
        .then((d) => {
          if (!alive) return;
          setItems((d.items ?? []).filter((a) => a.lat != null && a.lng != null));
        })
        .catch((e) => {
          if (!alive) return;
          toast.error(e instanceof ApiClientError ? e.message : "Could not load map data");
          setItems([]);
        })
        .finally(() => alive && setLoading(false));
    }), cleanup;
  }, [applied]);

  useEffect(() => {
    const cleanup = load();
    return cleanup;
  }, [load]);

  const markers: MapMarker[] = useMemo(
    () =>
      items.map((a) => ({
        id: a.id,
        lat: a.lat as number,
        lng: a.lng as number,
        title: a.title,
        color: a.category?.color ?? "#087F5B",
        label: a.category?.name?.slice(0, 3),
        photoId: a.photos?.[0]?.id ?? null,
        meta: `${a.district?.name ?? ""} • ${fmtDate(a.date)}`,
      })),
    [items]
  );

  const legend = useMemo(() => {
    const seen = new Map<string, string>();
    for (const a of items) {
      if (a.category?.name) seen.set(a.category.name, a.category.color ?? "#087F5B");
    }
    return Array.from(seen.entries()).map(([name, color]) => ({ name, color }));
  }, [items]);

  function applyFilters() {
    setApplied({
      districtId: districtId !== "ALL" ? districtId : "",
      categoryId: categoryId !== "ALL" ? categoryId : "",
      from,
      to,
    });
  }

  function resetFilters() {
    setDistrictId("ALL");
    setCategoryId("ALL");
    setFrom("");
    setTo("");
    setApplied({ districtId: "", categoryId: "", from: "", to: "" });
  }

  return (
    <div className="bg-background">
      {/* ============ HEADER ============ */}
      <section className="section-pad bg-secondary/40 pb-0">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full border border-primary/20 bg-secondary px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              Interactive map
            </span>
            <h1 className="mt-3 t-h1 text-foreground">
              Verified action, mapped across the Division
            </h1>
            <p className="mt-3 text-muted-foreground">
              Every marker is a verified community activity. Click a marker to preview it, or use the filters to
              focus on a district, category or date range.
            </p>
          </div>
        </div>
      </section>

      {/* ============ FILTERS + MAP ============ */}
      <section className="section-pad bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border bg-card p-4 sm:p-6">
            <div className="grid gap-4 lg:grid-cols-[1fr_1fr_auto_auto_auto] lg:items-end">
              <div>
                <span className="mb-1.5 block text-xs font-semibold text-foreground/80">District</span>
                <Select value={districtId} onValueChange={setDistrictId}>
                  <SelectTrigger aria-label="Filter by district" className="w-full">
                    <SelectValue placeholder="All districts" />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    <SelectItem value="ALL">All districts</SelectItem>
                    {geo.map((d) => (
                      <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <span className="mb-1.5 block text-xs font-semibold text-foreground/80">Category</span>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger aria-label="Filter by category" className="w-full">
                    <SelectValue placeholder="All categories" />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    <SelectItem value="ALL">All categories</SelectItem>
                    {categoryOptions.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.pillarTitle}: {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label htmlFor="map-from" className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-foreground/80">
                  <Calendar className="h-3.5 w-3.5 text-primary" /> From
                </label>
                <Input id="map-from" type="date" className="w-full lg:w-40" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From date" />
              </div>
              <div>
                <label htmlFor="map-to" className="mb-1.5 block text-xs font-semibold text-foreground/80">To</label>
                <Input id="map-to" type="date" className="w-full lg:w-40" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To date" />
              </div>
              <div className="flex gap-2">
                <Button className="flex-1 rounded-full bg-primary hover:bg-primary/90" onClick={applyFilters}>
                  <Filter className="h-4 w-4" /> Apply
                </Button>
                <Button variant="outline" className="rounded-full" onClick={resetFilters} aria-label="Reset filters">
                  <RotateCcw className="h-4 w-4" /> Reset
                </Button>
              </div>
            </div>
          </div>

          {/* Legend */}
          {legend.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2" aria-label="Map legend">
              <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Legend</span>
              {legend.map((l) => (
                <span key={l.name} className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground/80">
                  <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: l.color }} aria-hidden="true" />
                  {l.name}
                </span>
              ))}
            </div>
          )}

          {/* Map */}
          <div className="mt-4 overflow-hidden rounded-2xl border shadow-sm">
            <MapView markers={markers} height="h-[560px]" />
          </div>

          {/* Results */}
          <div className="mt-6">
            <p className="text-sm font-semibold text-foreground" aria-live="polite">
              {loading ? "Loading activities…" : `${markers.length.toLocaleString()} verified ${markers.length === 1 ? "activity" : "activities"} on the map`}
            </p>

            {!loading && markers.length === 0 && (
              <EmptyState
                icon={MapPin}
                title="No mapped activities for these filters"
                hint="Try widening the district, category or date range — verified activities appear here as soon as they carry location data."
              />
            )}

            {!loading && items.length > 0 && (
              <div className="custom-scrollbar mt-4 flex gap-4 overflow-x-auto pb-3">
                {items.map((a) => (
                  <button
                    key={a.id}
                    className="card-hover w-64 shrink-0 rounded-2xl border bg-card p-4 text-left focus-visible:outline-2 focus-visible:outline-primary"
                    onClick={() => {
                      setDetailId(a.id);
                      setDetailOpen(true);
                    }}
                    aria-label={`View details of ${a.title}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="line-clamp-2 text-sm font-bold text-foreground">{a.title}</h3>
                      <span
                        className="mt-0.5 inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ background: a.category?.color ?? "#087F5B" }}
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {a.village ?? a.district?.name ?? "—"}
                    </p>
                    <div className="mt-3 flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                      <span>{fmtDate(a.date)}</span>
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <Sprout className="h-3 w-3" /> Verified
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}

            <p className="mt-4 text-xs text-muted-foreground">
              Demo deployment — records are fictional sample data.
            </p>
          </div>
        </div>
      </section>

      <MapActivityDetailDialog activityId={detailId} open={detailOpen} onOpenChange={setDetailOpen} />
    </div>
  );
}
