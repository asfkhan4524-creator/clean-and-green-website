"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, FileBarChart, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api, qs, downloadUrl, ApiClientError } from "@/lib/client/api";
import { useAppStore } from "@/lib/client/store";
import { Spinner, EmptyState } from "@/components/shared/Primitives";
import { StatusBadge } from "@/components/shared/Badges";
import { GeographySelect, GeoValue } from "@/components/shared/GeographySelect";
import { IMPACT_FIELD_LABELS, REPORT_TYPES, STATUS_LABELS } from "@/lib/constants";
import { toast } from "sonner";

interface ReportColumn { key: string; label: string }

interface ReportPayload {
  title: string;
  periodLabel: string;
  generatedAt: string;
  generatedBy: string;
  jurisdictionNote: string;
  groupingNote: string;
  platformName: string;
  commissionerLine: string;
  columns: ReportColumn[];
  rows: Record<string, unknown>[];
  totals: Record<string, number>;
}

interface CategoryDTO { id: string; name: string }

function fmtNum(v: number, decimal = false): string {
  return v.toLocaleString(undefined, decimal ? { maximumFractionDigits: 1 } : { maximumFractionDigits: 0 });
}

function fmtCell(key: string, value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "number") return fmtNum(value, ["wasteCollectedKg", "wasteRecycledKg", "volunteerHours"].includes(key));
  if (key === "date" && typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }
  return String(value);
}

function ReportsView() {
  const { settings } = useAppStore();

  const [type, setType] = useState("monthly");
  const [geo, setGeo] = useState<GeoValue>({});
  const [categoryId, setCategoryId] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [custom, setCustom] = useState(false);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [categories, setCategories] = useState<CategoryDTO[]>([]);

  const [report, setReport] = useState<ReportPayload | null>(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    api.get<{ pillars: { categories: CategoryDTO[] }[] }>("/api/pillars")
      .then((d) => setCategories(d.pillars.flatMap((p) => p.categories)))
      .catch(() => undefined);
  }, []);

  const params = useMemo(() => {
    const useRange = custom && from && to;
    return {
      type,
      districtId: geo.districtId,
      tehsilId: geo.tehsilId,
      categoryId,
      status,
      from: useRange ? from : undefined,
      to: useRange ? to : undefined,
    };
  }, [type, geo.districtId, geo.tehsilId, categoryId, status, custom, from, to]);

  async function generate() {
    setGenerating(true);
    try {
      const res = await api.get<{ report: ReportPayload }>(`/api/reports${qs(params)}`);
      setReport(res.report);
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not generate report");
    } finally {
      setGenerating(false);
    }
  }

  function downloadCsv() {
    downloadUrl(`/api/reports${qs({ ...params, format: "csv" })}`);
    toast.success("CSV download started");
  }

  const typeLabel = REPORT_TYPES.find((t) => t.key === type)?.label ?? "Report";

  const totalsPairs = useMemo(() => {
    if (!report?.totals) return [];
    const ordered = ["total", "verified", ...Object.keys(IMPACT_FIELD_LABELS)];
    return ordered
      .filter((k) => k in report.totals)
      .map((k) => ({
        key: k,
        label: k === "total" ? "Total activities" : k === "verified" ? "Verified activities" : IMPACT_FIELD_LABELS[k],
        value: report.totals[k],
        decimal: ["wasteCollectedKg", "wasteRecycledKg", "volunteerHours"].includes(k),
      }));
  }, [report]);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="t-page text-foreground">Reports &amp; Analytics</h1>
          <p className="mt-1 text-sm text-muted-foreground">Official, print-ready reports built from verified records</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="rounded-full" onClick={downloadCsv} aria-label="Download CSV">
            <Download className="h-4 w-4" /> Download CSV
          </Button>
          <Button variant="outline" size="sm" className="rounded-full" onClick={() => window.print()} aria-label="Print report">
            <Printer className="h-4 w-4" /> Print
          </Button>
        </div>
      </div>

      {/* Controls */}
      <div className="no-print rounded-xl border bg-card p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Label className="mb-1.5 block text-xs font-semibold text-foreground/80">Report type</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger aria-label="Report type" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {REPORT_TYPES.map((t) => (
                  <SelectItem key={t.key} value={t.key}>{t.label}</SelectItem>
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
            <Label className="mb-1.5 block text-xs font-semibold text-foreground/80">Status</Label>
            <Select value={status} onValueChange={setStatus}>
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
          <div className="flex items-end">
            <label className="flex cursor-pointer items-center gap-2 pb-2 text-xs font-semibold text-foreground/85">
              <Checkbox checked={custom} onCheckedChange={(v) => setCustom(v === true)} aria-label="Use custom date range" />
              Custom date range
            </label>
          </div>
        </div>

        <div className="mt-4">
          <GeographySelect value={geo} onChange={setGeo} />
          <button
            className="mt-1.5 text-[11px] font-semibold text-primary hover:underline"
            onClick={() => setGeo({})}
            type="button"
          >
            Clear geography (all areas)
          </button>
        </div>

        {custom && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="rep-from" className="mb-1.5 block text-xs font-semibold text-foreground/80">From date</Label>
              <Input id="rep-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="rep-to" className="mb-1.5 block text-xs font-semibold text-foreground/80">To date</Label>
              <Input id="rep-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button className="rounded-full" onClick={generate} disabled={generating} aria-label="Generate report">
            <FileBarChart className="h-4 w-4" /> {generating ? "Generating…" : "Generate report"}
          </Button>
          {custom && (!from || !to) && (
            <p className="text-xs text-amber-700">Select both dates for a custom range, or the default period for the report type is used.</p>
          )}
        </div>
      </div>

      {/* Report document */}
      {generating ? (
        <Spinner />
      ) : !report ? (
        <EmptyState
          icon={FileBarChart}
          title="No report generated yet"
          hint="Choose a report type and scope above, then press Generate. Use Download CSV for spreadsheets or Print for the official paper format."
        />
      ) : (
        <div className="print-report rounded-xl border bg-white p-6 sm:p-8">
          {/* Centered government-style header */}
          <div className="text-center">
            <p className="text-lg font-extrabold uppercase tracking-wide text-[#063B2B] sm:text-xl">
              {settings.platformName || report.platformName}
            </p>
            <div className="mx-auto mt-2 h-0.5 w-24 rounded bg-[#D8B34A]" />
            <h2 className="mt-3 text-base font-extrabold uppercase tracking-wide text-foreground sm:text-lg">{report.title}</h2>
            <p className="mt-1 text-sm font-semibold text-foreground/80">Reporting period: {report.periodLabel}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{report.jurisdictionNote}</p>
          </div>

          {/* Meta row */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 border-y border-border/70 py-2 text-[11px] text-muted-foreground">
            <span>Generated by: <span className="font-semibold text-foreground/80">{report.generatedBy}</span></span>
            <span>Generated at: <span className="font-semibold text-foreground/80">{new Date(report.generatedAt).toLocaleString("en-GB")}</span></span>
          </div>

          {/* Summary totals */}
          <div className="mt-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Summary of totals</p>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {totalsPairs.map((t) => (
                <div key={t.key} className="rounded-lg border border-border/70 bg-secondary/30 px-3 py-2">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{t.label}</p>
                  <p className="mt-0.5 text-lg font-extrabold tabular-nums text-[#063B2B]">{fmtNum(t.value, t.decimal)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Main data table */}
          <div className="mt-6">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Detailed records</p>
            {report.rows.length === 0 ? (
              <EmptyState icon={FileBarChart} title="No records for this period" hint="Adjust the filters or reporting period and generate again." />
            ) : (
              <div className="mt-2 max-h-[520px] overflow-auto rounded-lg border custom-scrollbar">
                <table className="w-full min-w-[760px] text-left text-xs">
                  <thead>
                    <tr className="border-b bg-secondary text-[10px] uppercase tracking-wide text-muted-foreground">
                      {report.columns.map((c) => (
                        <th
                          key={c.key}
                          className={`sticky top-0 z-10 bg-secondary px-3 py-2 font-bold ${["total", "verified", "pending", "participants", "treesPlanted", "treesSurviving", "wasteCollectedKg", "wasteRecycledKg", "volunteerHours", "areaCleanedSqm", "locationsCleaned"].includes(c.key) ? "text-right" : ""}`}
                        >
                          {c.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {report.rows.map((r, i) => (
                      <tr key={i} className={`border-b border-border/60 last:border-0 ${i % 2 === 1 ? "bg-secondary/25" : ""}`}>
                        {report.columns.map((c) => (
                          <td
                            key={c.key}
                            className={`px-3 py-2 ${["total", "verified", "pending", "participants", "treesPlanted", "treesSurviving", "wasteCollectedKg", "wasteRecycledKg", "volunteerHours", "areaCleanedSqm", "locationsCleaned"].includes(c.key) ? "text-right tabular-nums font-semibold text-foreground/85" : "text-foreground/80"} ${c.key === "code" ? "font-mono text-[11px]" : ""}`}
                          >
                            {c.key === "status" ? <StatusBadge status={String(r[c.key])} /> : fmtCell(c.key, r[c.key])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Footer notes */}
          <div className="mt-6 space-y-2 border-t border-border/70 pt-4 text-[11px] leading-relaxed text-muted-foreground">
            {report.groupingNote && <p>{report.groupingNote}</p>}
            <p className="font-bold text-[#063B2B]">
              Verified figures are official; pending and rejected records are listed for transparency only.
            </p>
            {report.commissionerLine && <p className="text-foreground/75">{report.commissionerLine}</p>}
            <p>
              Report type: {typeLabel} • Generated {new Date(report.generatedAt).toLocaleString("en-GB")} • {report.platformName}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export { ReportsView };
export default ReportsView;
