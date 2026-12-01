"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search, Sprout, BadgeCheck, ChevronLeft, ChevronRight, RotateCcw,
  Calendar, Clock, MapPin, Users, User, Landmark, Sparkles, X,
  ClipboardCheck, TreePine, Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";
import { api, qs, ApiClientError } from "@/lib/client/api";
import { GeographySelect, type GeoValue } from "@/components/shared/GeographySelect";
import { Spinner, EmptyState } from "@/components/shared/Primitives";
import { activityFallbackSrc } from "@/config/environmentalAssets";

const PAGE_SIZE = 9;

interface ActivityListItem {
  id: string;
  code?: string;
  title: string;
  description: string;
  date: string;
  village?: string | null;
  locationDetails?: string | null;
  participants?: number | null;
  treesPlanted?: number | null;
  wasteCollectedKg?: number | null;
  wasteRecycledKg?: number | null;
  volunteerHours?: number | null;
  category?: { id: string; name: string; color?: string | null } | null;
  district?: { name: string } | null;
  tehsil?: { name: string } | null;
  unionCouncil?: { name: string } | null;
  userName?: string | null;
  photos?: { id: string; type: string; caption?: string | null }[];
}

interface CategoryOption {
  id: string;
  name: string;
  pillarTitle: string;
  color?: string | null;
}

interface DetailActivity {
  id: string;
  code?: string;
  title: string;
  description: string;
  date: string;
  startTime?: string | null;
  endTime?: string | null;
  durationHours?: number | null;
  village?: string | null;
  locationDetails?: string | null;
  lat?: number | null;
  lng?: number | null;
  participants?: number | null;
  organizer?: string | null;
  treesPlanted?: number | null;
  treesSurviving?: number | null;
  wasteCollectedKg?: number | null;
  wasteRecycledKg?: number | null;
  locationsCleaned?: number | null;
  areaCleanedSqm?: number | null;
  awarenessSessions?: number | null;
  volunteerHours?: number | null;
  verifiedAt?: string | null;
  createdAt?: string | null;
  campaign?: { id?: string; title: string } | null;
  category?: { id?: string; name: string; color?: string | null } | null;
  district?: { name: string } | null;
  tehsil?: { name: string } | null;
  unionCouncil?: { name: string } | null;
  userName?: string | null;
  user?: { fullName?: string; volunteerCode?: string | null } | null;
  photos?: { id: string; type: string; caption?: string | null }[];
}

function fmtDate(d: string): string {
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/* ================= Detail dialog (local to this view) ================= */

const PHOTO_TYPE_ORDER = ["BEFORE", "DURING", "AFTER", "OTHER"];

function PublicActivityDetailDialog({
  activityId, open, onOpenChange,
}: {
  activityId: string | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [data, setData] = useState<DetailActivity | null>(null);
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
        const a = (obj.activity ?? raw) as DetailActivity;
        setData(a);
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
    const byType = new Map<string, NonNullable<DetailActivity["photos"]>>();
    for (const p of data?.photos ?? []) {
      const list = byType.get(p.type) ?? [];
      list.push(p);
      byType.set(p.type, list);
    }
    return PHOTO_TYPE_ORDER.filter((t) => byType.has(t)).map((t) => ({ type: t, photos: byType.get(t)! }));
  }, [data]);

  const impactRows = data ? [
    { icon: Users, label: "Participants", value: data.participants },
    { icon: TreePine, label: "Trees planted", value: data.treesPlanted },
    { icon: Sprout, label: "Surviving trees", value: data.treesSurviving },
    { icon: Trash2, label: "Waste collected (kg)", value: data.wasteCollectedKg != null ? Math.round(data.wasteCollectedKg) : null },
    { icon: Sparkles, label: "Waste recycled (kg)", value: data.wasteRecycledKg != null ? Math.round(data.wasteRecycledKg) : null },
    { icon: MapPin, label: "Locations cleaned", value: data.locationsCleaned },
    { icon: ClipboardCheck, label: "Area cleaned (m²)", value: data.areaCleanedSqm != null ? Math.round(data.areaCleanedSqm) : null },
    { icon: Sparkles, label: "Awareness sessions", value: data.awarenessSessions },
    { icon: Clock, label: "Volunteer hours", value: data.volunteerHours },
  ].filter((r) => r.value != null && Number(r.value) !== 0) : [];

  const verifiedOn = data?.verifiedAt ?? data?.date;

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

            <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">{data.description}</p>

            {/* Meta grid */}
            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4 shrink-0 text-primary" />
                {fmtDate(data.date)}
                {data.startTime ? ` · ${data.startTime}${data.endTime ? `–${data.endTime}` : ""}` : ""}
              </div>
              {data.durationHours != null && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="h-4 w-4 shrink-0 text-primary" /> {data.durationHours} hours
                </div>
              )}
              <div className="flex items-center gap-2 text-muted-foreground">
                <Users className="h-4 w-4 shrink-0 text-primary" /> {data.participants ?? 0} participants
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <User className="h-4 w-4 shrink-0 text-primary" />
                {data.userName ?? data.user?.fullName ?? "Community volunteer"}
              </div>
              {data.organizer && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Landmark className="h-4 w-4 shrink-0 text-primary" /> Organized by {data.organizer}
                </div>
              )}
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4 shrink-0 text-primary" />
                {data.locationDetails ?? "Public location"}
                {data.lat != null && data.lng != null ? ` (GPS ${Number(data.lat).toFixed(4)}, ${Number(data.lng).toFixed(4)})` : ""}
              </div>
              {data.campaign?.title && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Sparkles className="h-4 w-4 shrink-0 text-[#D8B34A]" /> Campaign: {data.campaign.title}
                </div>
              )}
              {verifiedOn && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                  {data.verifiedAt ? `Verified on ${fmtDate(data.verifiedAt)}` : `Activity date ${fmtDate(data.date)}`}
                </div>
              )}
            </div>

            {/* Impact grid */}
            {impactRows.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">Impact measurements</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {impactRows.map((r, i) => (
                    <div key={i} className="rounded-lg border bg-secondary/40 p-2.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                        <r.icon className="h-3.5 w-3.5 text-primary" /> {r.label}
                      </div>
                      <p className="mt-1 text-lg font-extrabold tabular-nums">{r.value?.toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Photos grouped by type */}
            {grouped.length > 0 && (
              <div className="space-y-4">
                {grouped.map((g) => (
                  <div key={g.type}>
                    <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">{g.type} photographs</p>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {g.photos.map((p) => (
                        <button
                          key={p.id}
                          className="group relative overflow-hidden rounded-lg border focus-visible:outline-2"
                          onClick={() => setLightbox(`/api/photos/${p.id}`)}
                          aria-label={`Enlarge ${p.type.toLowerCase()} photograph`}
                        >
                          { }
                          <img
                            src={`/api/photos/${p.id}`}
                            alt={p.caption ?? `${p.type} photograph from ${data.title}`}
                            className="h-32 w-full object-cover transition group-hover:scale-[1.03]"
                            loading="lazy"
                          />
                          {p.caption && (
                            <span className="absolute inset-x-0 bottom-0 truncate bg-black/60 px-2 py-1 text-left text-[10px] text-white">
                              {p.caption}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Lightbox */}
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

export default function PublicActivitiesView() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [geoValue, setGeoValue] = useState<GeoValue>({});
  const [categoryId, setCategoryId] = useState("ALL");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<ActivityListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [pageSize, setPageSize] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(true);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  // category options flattened from pillars
  const [categoryOptions, setCategoryOptions] = useState<CategoryOption[]>([]);
  useEffect(() => {
    let alive = true;
    api.get<{ pillars: { id: string; title: string; categories?: { id: string; name: string; color?: string | null; active?: boolean }[] }[] }>("/api/pillars")
      .then((d) => {
        if (!alive) return;
        const opts: CategoryOption[] = [];
        for (const p of d.pillars ?? []) {
          for (const c of p.categories ?? []) {
            if (c.active === false) continue;
            opts.push({ id: c.id, name: c.name, pillarTitle: p.title, color: c.color });
          }
        }
        setCategoryOptions(opts);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  // debounce search
  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput.trim()), 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const totalPages = Math.max(1, Math.ceil(total / Math.max(1, pageSize)));

  const load = useCallback(() => {
    let alive = true;
    const cleanup = () => {
      alive = false;
    };
    return Promise.resolve().then(() => {
      if (!alive) return;
      setLoading(true);
      return api
        .get<{ total: number; page: number; pageSize: number; items: ActivityListItem[] }>(
          `/api/public/activities${qs({
            page,
            pageSize: PAGE_SIZE,
            search: search || undefined,
            districtId: geoValue.districtId ?? undefined,
            tehsilId: geoValue.tehsilId ?? undefined,
            unionCouncilId: geoValue.unionCouncilId ?? undefined,
            categoryId: categoryId !== "ALL" ? categoryId : undefined,
          })}`
        )
        .then((d) => {
          if (!alive) return;
          setItems(d.items ?? []);
          setTotal(d.total ?? 0);
          setPageSize(d.pageSize ?? PAGE_SIZE);
        })
        .catch((e) => {
          if (!alive) return;
          toast.error(e instanceof ApiClientError ? e.message : "Could not load activities");
          setItems([]);
          setTotal(0);
        })
        .finally(() => alive && setLoading(false));
    }), cleanup;
  }, [page, search, geoValue, categoryId]);

  useEffect(() => {
    const cleanup = load();
    return cleanup;
  }, [load]);

  function resetFilters() {
    setSearchInput("");
    setSearch("");
    setGeoValue({});
    setCategoryId("ALL");
    setPage(1);
  }

  function openDetail(id: string) {
    setDetailId(id);
    setDetailOpen(true);
  }

  return (
    <div className="bg-background">
      {/* ============ HEADER ============ */}
      <section className="section-pad bg-secondary/40 pb-0">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full border border-primary/20 bg-secondary px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              Verified activities
            </span>
            <h1 className="mt-3 t-h1 text-foreground">
              Explore verified community activities
            </h1>
            <p className="mt-3 text-muted-foreground">
              Every record below passed coordinator verification — photographs, location and measurements reviewed
              before being published to the public record.
            </p>
          </div>
        </div>
      </section>

      {/* ============ FILTERS + GRID ============ */}
      <section className="section-pad bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Filters card */}
          <div className="rounded-2xl border bg-card p-4 sm:p-6">
            <div className="grid gap-4 lg:grid-cols-[1fr_2fr_auto_auto] lg:items-end">
              <div>
                <label htmlFor="activity-search" className="mb-1.5 block text-xs font-semibold text-foreground/80">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="activity-search"
                    className="pl-9 pr-8"
                    placeholder="Search titles, villages, descriptions…"
                    value={searchInput}
                    onChange={(e) => {
                      setSearchInput(e.target.value);
                      setPage(1);
                    }}
                    aria-label="Search activities"
                  />
                  {searchInput && (
                    <button
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-muted"
                      onClick={() => {
                        setSearchInput("");
                        setSearch("");
                        setPage(1);
                      }}
                      aria-label="Clear search"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
              <div>
                <span className="mb-1.5 block text-xs font-semibold text-foreground/80">Location (optional)</span>
                <GeographySelect
                  requiredAll={false}
                  value={geoValue}
                  onChange={(v) => {
                    setGeoValue(v);
                    setPage(1);
                  }}
                />
              </div>
              <div className="min-w-44">
                <span className="mb-1.5 block text-xs font-semibold text-foreground/80">Category</span>
                <Select
                  value={categoryId}
                  onValueChange={(v) => {
                    setCategoryId(v || "ALL");
                    setPage(1);
                  }}
                >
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
                <Button variant="outline" className="w-full rounded-full" onClick={resetFilters}>
                  <RotateCcw className="h-4 w-4" /> Reset
                </Button>
              </div>
            </div>
          </div>

          {/* Results info */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              {loading ? "Loading…" : `${total.toLocaleString()} verified ${total === 1 ? "activity" : "activities"} found`}
              {!loading && total > 0 && (
                <span className="ml-2 text-xs">— page {page} of {Math.max(1, Math.ceil(total / Math.max(1, pageSize)))}</span>
              )}
            </p>
          </div>

          {/* Grid */}
          {loading ? (
            <Spinner className="py-16" />
          ) : items.length === 0 ? (
            <EmptyState
              icon={Sprout}
              title="No verified activities match your filters"
              hint="Try widening the location or clearing the search — new activities appear here as soon as coordinators verify them."
            />
          ) : (
            <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((a) => (
                <button
                  key={a.id}
                  className="card-hover group flex flex-col overflow-hidden rounded-2xl border bg-card text-left focus-visible:outline-2 focus-visible:outline-primary"
                  onClick={() => openDetail(a.id)}
                  aria-label={`View details of ${a.title}`}
                >
                  <div className="relative h-40 overflow-hidden bg-secondary">
                    {a.photos?.[0] ? (
                      <img
                        src={`/api/photos/${a.photos[0].id}`}
                        alt={a.photos[0].caption ?? a.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <img
                        src={activityFallbackSrc(a.category?.name ?? "", a.title)}
                        alt=""
                        className="h-full w-full object-cover opacity-90 transition duration-300 group-hover:scale-105"
                        loading="lazy"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold text-white"
                      style={{ background: a.category?.color ?? "#087F5B" }}
                    >
                      {a.category?.name}
                    </span>
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      <BadgeCheck className="h-3 w-3" /> Verified
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="line-clamp-1 text-base font-bold text-foreground group-hover:text-primary">{a.title}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {[a.district?.name, a.unionCouncil?.name].filter(Boolean).join(" • ")}
                      {a.village ? ` — ${a.village}` : ""}
                    </p>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{a.description}</p>
                    <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold text-primary">
                      {(a.treesPlanted ?? 0) > 0 && <span className="rounded-full bg-secondary px-2 py-0.5">{a.treesPlanted?.toLocaleString()} trees</span>}
                      {(a.wasteCollectedKg ?? 0) > 0 && <span className="rounded-full bg-secondary px-2 py-0.5">{Math.round(a.wasteCollectedKg!).toLocaleString()} kg waste</span>}
                      {(a.participants ?? 0) > 0 && <span className="rounded-full bg-secondary px-2 py-0.5">{a.participants} participants</span>}
                      {(a.volunteerHours ?? 0) > 0 && <span className="rounded-full bg-secondary px-2 py-0.5">{a.volunteerHours} hours</span>}
                    </div>
                    <p className="mt-auto pt-3 text-xs font-semibold text-muted-foreground">{fmtDate(a.date)}</p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Demo note */}
          <p className="mt-6 text-center text-xs text-muted-foreground">
            Demo deployment — records are fictional sample data.
          </p>

          {/* Pagination */}
          {total > pageSize && (
            <div className="mt-4 flex items-center justify-center gap-3">
              <Button
                variant="outline"
                className="rounded-full"
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </Button>
              <span className="text-sm font-semibold tabular-nums text-muted-foreground" aria-live="polite">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="outline"
                className="rounded-full"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </section>

      <PublicActivityDetailDialog activityId={detailId} open={detailOpen} onOpenChange={setDetailOpen} />
    </div>
  );
}
