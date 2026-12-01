"use client";

import { useCallback, useEffect, useState } from "react";
import { ClipboardCheck, Camera, RefreshCw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api, qs, ApiClientError } from "@/lib/client/api";
import { Spinner, EmptyState } from "@/components/shared/Primitives";
import { StatusBadge } from "@/components/shared/Badges";
import { ActivityDetailDialog } from "@/components/shared/ActivityDetailDialog";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface QueueItem {
  id: string;
  code: string;
  title: string;
  createdAt: string;
  date: string;
  status: string;
  village: string | null;
  _count: { photos: number };
  category: { id: string; name: string; color: string | null };
  district?: { id: string; name: string } | null;
  tehsil?: { id: string; name: string } | null;
  unionCouncil?: { id: string; name: string } | null;
  user: { id: string; fullName: string; volunteerCode: string | null };
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} d ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function fmtDate(d: string): string {
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function locationLine(a: QueueItem): string {
  return [a.district?.name, a.tehsil?.name, a.unionCouncil?.name, a.village].filter(Boolean).join(" / ") || "—";
}

const asc = (a: QueueItem, b: QueueItem) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();

function VerificationView() {
  const [submitted, setSubmitted] = useState<QueueItem[]>([]);
  const [inReview, setInReview] = useState<QueueItem[]>([]);
  const [corrected, setCorrected] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("submitted");
  const [detailId, setDetailId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const load = useCallback(() => {
    let alive = true;
    const cleanup = () => {
      alive = false;
    };
    void Promise.resolve()
      .then(async () => {
        if (!alive) return;
        setLoading(true);
        const results = await Promise.allSettled([
          api.get<{ items: QueueItem[] }>(`/api/activities${qs({ status: "SUBMITTED", pageSize: 50 })}`),
          api.get<{ items: QueueItem[] }>(`/api/activities${qs({ status: "UNDER_REVIEW", pageSize: 50 })}`),
          api.get<{ items: QueueItem[] }>(`/api/activities${qs({ status: "CORRECTION", pageSize: 50 })}`),
        ]);
        if (!alive) return;
        if (results[0].status === "fulfilled") setSubmitted([...results[0].value.items].sort(asc));
        if (results[1].status === "fulfilled") setInReview([...results[1].value.items].sort(asc));
        if (results[2].status === "fulfilled") setCorrected([...results[2].value.items].sort(asc));
        if (results.every((r) => r.status === "rejected")) {
          const err = results[0] as PromiseRejectedResult;
          toast.error(err.reason instanceof ApiClientError ? err.reason.message : "Could not load the verification queue");
        }
        setLoading(false);
      })
      .catch(() => undefined);
    return cleanup;
  }, []);

  useEffect(() => {
    const cleanup = load();
    return cleanup;
  }, [load]);

  const onChanged = () => {
    load();
    toast.success("Queue updated");
  };

  const open = (a: QueueItem) => {
    setDetailId(a.id);
    setDetailOpen(true);
  };

  const queues: { key: string; label: string; items: QueueItem[] }[] = [
    { key: "submitted", label: "New submissions", items: submitted },
    { key: "review", label: "In review", items: inReview },
    { key: "corrected", label: "Corrected & resubmitted", items: corrected },
  ];

  const totalWaiting = submitted.length + inReview.length + corrected.length;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="t-page text-foreground">Verification Queue</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {totalWaiting} record{totalWaiting === 1 ? "" : "s"} waiting across all queues — oldest first
          </p>
        </div>
        <Button variant="outline" size="sm" className="rounded-full" onClick={load} aria-label="Refresh queue">
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      {/* Summary chips */}
      <div className="flex flex-wrap gap-2">
        {queues.map((q) => (
          <button
            key={q.key}
            onClick={() => setTab(q.key)}
            aria-label={`Show ${q.label}`}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold transition",
              tab === q.key ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground/80 hover:bg-secondary"
            )}
          >
            {q.label}
            <span className={cn("rounded-full px-1.5 text-[10px]", tab === q.key ? "bg-white/20" : "bg-secondary text-primary")}>
              {q.items.length}
            </span>
          </button>
        ))}
      </div>

      {/* Protocol note */}
      <div className="rounded-xl border border-primary/25 bg-secondary/50 p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4.5 w-4.5 text-primary" />
          <p className="text-sm font-extrabold text-foreground">Verification protocol</p>
        </div>
        <ul className="mt-2 grid gap-1.5 text-xs leading-relaxed text-foreground/80 sm:grid-cols-2">
          <li>• Check the evidence: photographs must plausibly show the described activity, location and scale.</li>
          <li>• Sanity-check the measurements (trees, waste kg, hours, participants) against the photos and description.</li>
          <li>• You cannot verify your own submissions — a different reviewer must approve every record.</li>
          <li>• Rejections and correction requests always require a clear written reason (at least 10 characters).</li>
        </ul>
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="submitted">New submissions ({submitted.length})</TabsTrigger>
            <TabsTrigger value="review">In review ({inReview.length})</TabsTrigger>
            <TabsTrigger value="corrected">Corrected ({corrected.length})</TabsTrigger>
          </TabsList>

          {queues.map((q) => (
            <TabsContent key={q.key} value={q.key} className="pt-4">
              {q.items.length === 0 ? (
                <EmptyState
                  icon={ClipboardCheck}
                  title="Queue is clear — all caught up!"
                  hint="New submissions in this stage will appear here as volunteers record activities."
                />
              ) : (
                <>
                  {/* Desktop table */}
                  <div className="hidden overflow-x-auto rounded-xl border bg-card md:block">
                    <table className="w-full min-w-[920px] text-left text-sm">
                      <thead>
                        <tr className="border-b bg-secondary/50 text-[11px] uppercase tracking-wide text-muted-foreground">
                          <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">Activity</th>
                          <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">Volunteer</th>
                          <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">Category</th>
                          <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">Location</th>
                          <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">Submitted</th>
                          <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">Photos</th>
                          <th className="sticky top-0 z-10 bg-secondary/60 px-4 py-2.5 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {q.items.map((a, i) => (
                          <tr
                            key={a.id}
                            className={cn(
                              "cursor-pointer border-b border-border/60 transition-colors last:border-0 hover:bg-secondary/40",
                              i % 2 === 1 && "bg-secondary/20"
                            )}
                            onClick={() => open(a)}
                          >
                            <td className="px-4 py-3">
                              <p className="font-semibold text-foreground">{a.title}</p>
                              <p className="font-mono text-[11px] text-muted-foreground">{a.code}</p>
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-medium text-foreground/90">{a.user?.fullName ?? "—"}</p>
                              {a.user?.volunteerCode && <p className="font-mono text-[11px] text-muted-foreground">{a.user.volunteerCode}</p>}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className="inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold text-white"
                                style={{ background: a.category?.color ?? "#087F5B" }}
                              >
                                {a.category?.name}
                              </span>
                            </td>
                            <td className="max-w-[220px] truncate px-4 py-3 text-foreground/75" title={locationLine(a)}>
                              {locationLine(a)}
                            </td>
                            <td className="px-4 py-3 tabular-nums text-foreground/75">
                              {fmtDate(a.createdAt)}
                              <p className="text-[11px] text-muted-foreground">{timeAgo(a.createdAt)}</p>
                            </td>
                            <td className="px-4 py-3">
                              <span className="inline-flex items-center gap-1 text-foreground/75">
                                <Camera className="h-3.5 w-3.5 text-muted-foreground" /> {a._count?.photos ?? 0}
                              </span>
                            </td>
                            <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile cards */}
                  <div className="grid gap-3 md:hidden">
                    {q.items.map((a) => (
                      <button
                        key={a.id}
                        className="rounded-xl border bg-card p-4 text-left transition hover:bg-secondary/30"
                        onClick={() => open(a)}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold leading-snug text-foreground">{a.title}</p>
                            <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">{a.code}</p>
                          </div>
                          <StatusBadge status={a.status} />
                        </div>
                        <p className="mt-2 text-xs text-muted-foreground">
                          {a.user?.fullName} {a.user?.volunteerCode ? `(${a.user.volunteerCode})` : ""}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">{locationLine(a)}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span
                            className="rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                            style={{ background: a.category?.color ?? "#087F5B" }}
                          >
                            {a.category?.name}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                            <Camera className="h-3 w-3" /> {a._count?.photos ?? 0}
                          </span>
                          <span className="text-[11px] text-muted-foreground">{timeAgo(a.createdAt)}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </TabsContent>
          ))}
        </Tabs>
      )}

      <ActivityDetailDialog
        activityId={detailId}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onChanged={onChanged}
      />
    </div>
  );
}

export { VerificationView };
export default VerificationView;
