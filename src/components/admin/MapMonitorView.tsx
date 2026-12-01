"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Info, MapPinned, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api, qs, ApiClientError } from "@/lib/client/api";
import { useAppStore } from "@/lib/client/store";
import { Spinner } from "@/components/shared/Primitives";
import { StatusBadge } from "@/components/shared/Badges";
import { MapView, type MapMarker } from "@/components/shared/MapView";
import { useGeography } from "@/components/shared/GeographySelect";
import { ActivityDetailDialog } from "@/components/shared/ActivityDetailDialog";
import { STATUS_LABELS } from "@/lib/constants";
import { toast } from "sonner";

interface MapItem {
  id: string;
  code: string;
  title: string;
  status: string;
  date: string;
  lat: number;
  lng: number;
  village: string | null;
  participants: number;
  treesPlanted: number | null;
  wasteCollectedKg: number | null;
  category: { id: string; name: string; color: string | null; icon?: string };
  district?: { name: string } | null;
  unionCouncil?: { name: string } | null;
  photos?: { id: string }[];
}

interface CategoryDTO { id: string; name: string }

function fmtDate(d: string): string {
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function MapMonitorView() {
  const { user } = useAppStore();
  const { geo } = useGeography();

  const [scope, setScope] = useState("public");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [districtFilter, setDistrictFilter] = useState("ALL");
  const [categoryId, setCategoryId] = useState("ALL");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [applied, setApplied] = useState<{ scope: string; status: string; districtId: string; categoryId: string; from: string; to: string }>({
    scope: "public", status: "ALL", districtId: "ALL", categoryId: "ALL", from: "", to: "",
  });
  const [items, setItems] = useState<MapItem[]>([]);
  const [canReviewScope, setCanReviewScope] = useState(false);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    api.get<{ pillars: { categories: CategoryDTO[] }[] }>("/api/pillars")
      .then((d) => setCategories(d.pillars.flatMap((p) => p.categories)))
      .catch(() => undefined);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const isReview = applied.scope === "review";
      const res = await api.get<{ items: MapItem[]; canReviewScope: boolean }>(`/api/map${qs({
        scope: isReview ? "review" : undefined,
        status: isReview ? applied.status : undefined,
        districtId: applied.districtId,
        categoryId: applied.categoryId,
        from: applied.from || undefined,
        to: applied.to || undefined,
      })}`);
      setItems(res.items);
      setCanReviewScope(res.canReviewScope);
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not load map data");
    } finally {
      setLoading(false);
    }
  }, [applied]);

  useEffect(() => {
    load();
  }, [load, tick]);

  const markers: MapMarker[] = useMemo(
    () =>
      items.map((a) => ({
        id: a.id,
        lat: a.lat,
        lng: a.lng,
        title: a.title,
        color: a.category?.color ?? "#087F5B",
        label: a.category?.name?.slice(0, 3),
        photoId: a.photos?.[0]?.id ?? null,
        meta: `${a.status === "VERIFIED" ? "Verified" : STATUS_LABELS[a.status] ?? a.status} • ${a.unionCouncil?.name ?? a.district?.name ?? ""} • ${fmtDate(a.date)}`,
      })),
    [items]
  );

  const listItems = items.slice(0, 30);

  const legend = useMemo(() => {
    const seen = new Map<string, string>();
    for (const a of items) if (!seen.has(a.category?.name ?? "?")) seen.set(a.category?.name ?? "?", a.category?.color ?? "#087F5B");
    return Array.from(seen.entries()).map(([name, color]) => ({ name, color }));
  }, [items]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const a of items) counts[a.status] = (counts[a.status] ?? 0) + 1;
    return counts;
  }, [items]);

  const jurisdiction =
    user?.role === "SUPER_ADMIN"
      ? "Entire Division"
      : [user?.assignedDistrict?.name, user?.assignedTehsil?.name, user?.assignedUc?.name].filter(Boolean).join(" / ") || "your jurisdiction";

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="t-page text-foreground">Map Monitoring</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Reviewer view of activity locations across {jurisdiction}
          </p>
        </div>
        <Button variant="outline" size="sm" className="rounded-full" onClick={() => setTick((t) => t + 1)} aria-label="Refresh map">
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      {/* Controls */}
      <div className="rounded-xl border bg-card p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <Label className="mb-1.5 block text-xs font-semibold text-foreground/80">Scope</Label>
            <Select value={scope} onValueChange={(v) => setScope(v)}>
              <SelectTrigger aria-label="Map scope" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="public">Public — verified only</SelectItem>
                <SelectItem value="review">Review scope — my jurisdiction</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {scope === "review" && (
            <div>
              <Label className="mb-1.5 block text-xs font-semibold text-foreground/80">Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger aria-label="Status filter" className="w-full">
                  <SelectValue placeholder="All reviewable statuses" />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  <SelectItem value="ALL">All reviewable statuses</SelectItem>
                  {Object.entries(STATUS_LABELS).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div>
            <Label className="mb-1.5 block text-xs font-semibold text-foreground/80">District</Label>
            <Select value={districtFilter} onValueChange={setDistrictFilter}>
              <SelectTrigger aria-label="District filter" className="w-full">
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
            <Label className="mb-1.5 block text-xs font-semibold text-foreground/80">Category</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger aria-label="Category filter" className="w-full">
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                <SelectItem value="ALL">All categories</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="map-from" className="mb-1.5 block text-xs font-semibold text-foreground/80">From date</Label>
            <Input id="map-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="map-to" className="mb-1.5 block text-xs font-semibold text-foreground/80">To date</Label>
            <Input id="map-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
        </div>
        <div className="mt-4">
          <Button
            size="sm"
            className="rounded-full"
            onClick={() => setApplied({ scope, status: statusFilter, districtId: districtFilter, categoryId, from, to })}
          >
            Apply
          </Button>
        </div>
        {scope === "review" && !canReviewScope && (
          <p className="mt-3 flex items-center gap-1.5 text-xs text-amber-700">
            <Info className="h-3.5 w-3.5" /> Review scope requires verification permission — showing the public verified set instead.
          </p>
        )}
      </div>

      {/* Counts */}
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5">
          <MapPinned className="h-3.5 w-3.5 text-primary" /> <span className="tabular-nums">{items.length.toLocaleString()}</span> markers
        </span>
        {Object.entries(statusCounts).map(([k, n]) => (
          <span key={k} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/50 px-3 py-1.5 text-foreground/80">
            {STATUS_LABELS[k] ?? k}: <span className="tabular-nums">{n}</span>
          </span>
        ))}
      </div>

      {/* Map + list */}
      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="overflow-hidden rounded-xl border">
          <MapView markers={markers} height="h-[480px]" />
        </div>
        <div>
          <div className="rounded-xl border bg-card p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Activity list (latest {listItems.length})</p>
            <ul className="mt-3 max-h-[416px] space-y-2 overflow-y-auto custom-scrollbar pe-1" aria-label="Map activities">
              {loading && items.length === 0 ? (
                <Spinner className="py-6" />
              ) : listItems.length === 0 ? (
                <li className="py-8 text-center text-sm text-muted-foreground">No activities match the current filters.</li>
              ) : (
                listItems.map((a) => (
                  <li key={a.id}>
                    <button
                      className="flex w-full items-start gap-2.5 rounded-lg border border-border/70 p-2.5 text-left transition hover:bg-secondary/40"
                      onClick={() => {
                        setDetailId(a.id);
                        setDetailOpen(true);
                      }}
                      aria-label={`Open ${a.title}`}
                    >
                      <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: a.category?.color ?? "#087F5B" }} aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-foreground">{a.title}</span>
                        <span className="block truncate text-[11px] text-muted-foreground">
                          {a.village ?? a.unionCouncil?.name ?? a.district?.name ?? ""} • {fmtDate(a.date)}
                        </span>
                        <span className="mt-1 inline-block"><StatusBadge status={a.status} /></span>
                      </span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
          {/* Legend */}
          <div className="mt-4 rounded-xl border bg-card p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Categories present</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {legend.length === 0 ? (
                <p className="text-xs text-muted-foreground">No categories in scope.</p>
              ) : (
                legend.map((l) => (
                  <span key={l.name} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-semibold text-foreground/80">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: l.color }} aria-hidden />
                    {l.name}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <ActivityDetailDialog
        activityId={detailId}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onChanged={() => setTick((t) => t + 1)}
      />
    </div>
  );
}

export { MapMonitorView };
export default MapMonitorView;
