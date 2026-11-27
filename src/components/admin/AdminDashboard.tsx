"use client";

import { useCallback, useEffect, useState } from "react";
import {
  RefreshCw, Printer, ListChecks, CheckCircle2, Hourglass, PenLine, XCircle,
  Users, UserCheck, TreePine, Trash2, Recycle, Clock, MapPin, ClipboardList,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api, qs, ApiClientError } from "@/lib/client/api";
import { useAppStore } from "@/lib/client/store";
import { Spinner, StatCard } from "@/components/shared/Primitives";
import { StatusBadge } from "@/components/shared/Badges";
import { AreaChartCard, BarChartCard, PieChartCard } from "@/components/shared/Charts";
import { GeographySelect, GeoValue } from "@/components/shared/GeographySelect";
import { ActivityDetailDialog } from "@/components/shared/ActivityDetailDialog";
import { STATUS_LABELS } from "@/lib/constants";
import { toast } from "sonner";

interface DashboardSummary {
  total: number; verified: number; pending: number; rejected: number; correction: number; drafts: number;
  treesPlanted: number; treesSurviving: number; wasteCollectedKg: number; wasteRecycledKg: number;
  volunteerHours: number; participants: number; areaCleanedSqm: number; locationsCleaned: number;
  localities: number; volunteers: number; volunteersActive: number;
}

interface DashboardData {
  summary: DashboardSummary;
  charts: {
    monthly: { label: string; activities: number; verified: number; trees: number; waste: number; recycled: number; volunteers: number }[];
    byDistrict: { name: string; value: number }[];
    byCategory: { name: string; color: string; value: number }[];
    verification: { name: string; value: number }[];
  };
  recent: {
    id: string; code: string; title: string; status: string; date: string;
    category: { name: string; color: string | null };
    user: { fullName: string };
  }[];
}

interface CategoryDTO { id: string; name: string; color: string | null }

function fmtDate(d: string): string {
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function AdminDashboard() {
  const { user, settings } = useAppStore();
  const role = user?.role ?? "COORDINATOR";

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const [draft, setDraft] = useState<{ from: string; to: string; geo: GeoValue; categoryId: string; status: string }>(
    { from: "", to: "", geo: {}, categoryId: "ALL", status: "ALL" }
  );
  const [applied, setApplied] = useState(draft);
  const [tick, setTick] = useState(0);

  const load = useCallback(async () => {
    try {
      const res = await api.get<DashboardData>(`/api/dashboard${qs({
        from: applied.from || undefined,
        to: applied.to || undefined,
        districtId: applied.geo.districtId,
        tehsilId: applied.geo.tehsilId,
        ucId: applied.geo.unionCouncilId,
        categoryId: applied.categoryId,
        status: applied.status,
      })}`);
      setData(res);
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not load dashboard");
    } finally {
      setLoading(false);
    }
  }, [applied]);

  useEffect(() => {
    load();
  }, [load, tick]);

  useEffect(() => {
    let alive = true;
    api.get<{ pillars: { categories: CategoryDTO[] }[] }>("/api/pillars")
      .then((d) => {
        if (alive) setCategories(d.pillars.flatMap((p) => p.categories));
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const title = role === "SUPER_ADMIN" ? "Division Dashboard" : role === "DISTRICT_ADMIN" ? "District Dashboard" : "Locality Dashboard";
  const jurisdiction =
    role === "SUPER_ADMIN"
      ? "Entire Division"
      : [user?.assignedDistrict?.name, user?.assignedTehsil?.name, user?.assignedUc?.name]
          .filter(Boolean)
          .join(" / ") || "Entire Division";

  const s = data?.summary;
  const kpis: { label: string; value: number; icon: React.ElementType }[] = [
    { label: "Total activities", value: s?.total ?? 0, icon: ListChecks },
    { label: "Verified", value: s?.verified ?? 0, icon: CheckCircle2 },
    { label: "Pending review", value: s?.pending ?? 0, icon: Hourglass },
    { label: "Requires correction", value: s?.correction ?? 0, icon: PenLine },
    { label: "Rejected", value: s?.rejected ?? 0, icon: XCircle },
    { label: "Registered volunteers", value: s?.volunteers ?? 0, icon: Users },
    { label: "Active volunteers", value: s?.volunteersActive ?? 0, icon: UserCheck },
    { label: "Trees planted", value: s?.treesPlanted ?? 0, icon: TreePine },
    { label: "Waste collected (kg)", value: s?.wasteCollectedKg ?? 0, icon: Trash2 },
    { label: "Waste recycled (kg)", value: s?.wasteRecycledKg ?? 0, icon: Recycle },
    { label: "Volunteer hours", value: s?.volunteerHours ?? 0, icon: Clock },
    { label: "Participants", value: s?.participants ?? 0, icon: Users },
    { label: "Localities engaged", value: s?.localities ?? 0, icon: MapPin },
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="t-page text-foreground">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {jurisdiction} • Environmental operations overview
          </p>
        </div>
        <div className="no-print flex gap-2">
          <Button variant="outline" size="sm" className="rounded-full" onClick={() => setTick((t) => t + 1)} aria-label="Refresh dashboard">
            <RefreshCw className="h-4 w-4" /> Refresh
          </Button>
          <Button variant="outline" size="sm" className="rounded-full" onClick={() => window.print()} aria-label="Print summary">
            <Printer className="h-4 w-4" /> Print
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="no-print rounded-xl border bg-card p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Label htmlFor="dash-from" className="mb-1.5 block text-xs font-semibold text-foreground/80">From date</Label>
            <Input id="dash-from" type="date" value={draft.from} onChange={(e) => setDraft({ ...draft, from: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="dash-to" className="mb-1.5 block text-xs font-semibold text-foreground/80">To date</Label>
            <Input id="dash-to" type="date" value={draft.to} onChange={(e) => setDraft({ ...draft, to: e.target.value })} />
          </div>
          <div>
            <Label className="mb-1.5 block text-xs font-semibold text-foreground/80">Category</Label>
            <Select value={draft.categoryId} onValueChange={(v) => setDraft({ ...draft, categoryId: v })}>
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
            <Label className="mb-1.5 block text-xs font-semibold text-foreground/80">Status</Label>
            <Select value={draft.status} onValueChange={(v) => setDraft({ ...draft, status: v })}>
              <SelectTrigger aria-label="Status filter" className="w-full">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                <SelectItem value="ALL">All statuses</SelectItem>
                {Object.entries(STATUS_LABELS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="mt-4">
          <GeographySelect value={draft.geo} onChange={(v) => setDraft({ ...draft, geo: v })} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button size="sm" className="rounded-full" onClick={() => setApplied(draft)}>Apply filters</Button>
          <Button
            size="sm"
            variant="ghost"
            className="rounded-full"
            onClick={() => {
              const reset = { from: "", to: "", geo: {}, categoryId: "ALL", status: "ALL" };
              setDraft(reset);
              setApplied(reset);
            }}
          >
            Reset
          </Button>
        </div>
      </div>

      {loading && !data ? (
        <Spinner />
      ) : !data || !s ? (
        <p className="py-10 text-center text-sm text-muted-foreground">No data available right now.</p>
      ) : (
        <>
          {/* Print-only header */}
          <div className="hidden print:block">
            <p className="text-center text-lg font-extrabold text-[#063B2B]">
              {settings.platformName ?? "Green & Clean Malakand"} — {title}
            </p>
            <p className="text-center text-xs text-muted-foreground">
              {jurisdiction} • Generated {new Date().toLocaleString("en-GB")}
            </p>
          </div>

          {/* Printable summary: KPIs + recent table */}
          <div className="print-report space-y-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {kpis.map((k) => (
                <StatCard key={k.label} label={k.label} value={k.value.toLocaleString()} icon={k.icon} />
              ))}
            </div>

            <div className="rounded-xl border bg-card p-4 sm:p-6">
              <h2 className="text-base font-extrabold text-foreground">Recent submissions</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">Latest records received for verification — click a row to review.</p>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead>
                    <tr className="border-b text-[11px] uppercase tracking-wide text-muted-foreground">
                      <th className="py-2 pe-4 font-semibold">Activity</th>
                      <th className="py-2 pe-4 font-semibold">Volunteer</th>
                      <th className="py-2 pe-4 font-semibold">Category</th>
                      <th className="py-2 pe-4 font-semibold">Status</th>
                      <th className="py-2 font-semibold">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recent.map((a) => (
                      <tr
                        key={a.id}
                        className="cursor-pointer border-b border-border/60 transition-colors last:border-0 hover:bg-secondary/40"
                        onClick={() => {
                          setDetailId(a.id);
                          setDetailOpen(true);
                        }}
                      >
                        <td className="py-2.5 pe-4">
                          <p className="font-semibold text-foreground">{a.title}</p>
                          <p className="font-mono text-[11px] text-muted-foreground">{a.code}</p>
                        </td>
                        <td className="py-2.5 pe-4 text-foreground/80">{a.user?.fullName ?? "—"}</td>
                        <td className="py-2.5 pe-4">
                          <span
                            className="inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold text-white"
                            style={{ background: a.category?.color ?? "#087F5B" }}
                          >
                            {a.category?.name}
                          </span>
                        </td>
                        <td className="py-2.5 pe-4"><StatusBadge status={a.status} /></td>
                        <td className="py-2.5 tabular-nums text-foreground/70">{fmtDate(a.date)}</td>
                      </tr>
                    ))}
                    {data.recent.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-sm text-muted-foreground">No submissions in this period yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Charts (screen only) */}
          <div className="no-print grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border bg-card p-4 sm:p-6 lg:col-span-2">
              <h2 className="text-base font-extrabold text-foreground">Monthly activity trend</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">Last 12 months — submissions vs verified records</p>
              <div className="mt-4">
                <AreaChartCard
                  data={data.charts.monthly}
                  series={[
                    { key: "activities", name: "Activities", color: "#087F5B" },
                    { key: "verified", name: "Verified", color: "#D8B34A" },
                  ]}
                />
              </div>
            </div>
            <div className="rounded-xl border bg-card p-4 sm:p-6">
              <h2 className="text-base font-extrabold text-foreground">Activities by district</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">Current filter scope</p>
              <div className="mt-4">
                {data.charts.byDistrict.length === 0 ? (
                  <p className="py-16 text-center text-sm text-muted-foreground">No district data in this period.</p>
                ) : (
                  <BarChartCard
                    data={data.charts.byDistrict}
                    series={[{ key: "value", name: "Activities", color: "#0A5C44" }]}
                    xKey="name"
                    xAngle={-35}
                  />
                )}
              </div>
            </div>
            <div className="rounded-xl border bg-card p-4 sm:p-6">
              <h2 className="text-base font-extrabold text-foreground">Verification breakdown</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">Share of records by review status</p>
              <div className="mt-4">
                <PieChartCard data={data.charts.verification} />
              </div>
            </div>
            <div className="rounded-xl border bg-card p-4 sm:p-6 lg:col-span-2">
              <h2 className="text-base font-extrabold text-foreground">Top activity categories</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">Most recorded categories in scope</p>
              <div className="mt-4">
                {data.charts.byCategory.length === 0 ? (
                  <p className="py-16 text-center text-sm text-muted-foreground">No category data in this period.</p>
                ) : (
                  <BarChartCard
                    data={data.charts.byCategory}
                    series={[{ key: "value", name: "Activities", color: "#087F5B" }]}
                    xKey="name"
                    vertical
                    height={Math.max(220, data.charts.byCategory.length * 34)}
                  />
                )}
              </div>
            </div>
          </div>
        </>
      )}

      <ActivityDetailDialog
        activityId={detailId}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onChanged={() => setTick((t) => t + 1)}
      />
    </div>
  );
}

export { AdminDashboard };
export default AdminDashboard;
