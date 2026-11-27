"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Award, ChevronRight, ClipboardCheck, ClipboardList, Clock, MessageSquareWarning,
  PlusCircle, Sprout, Trash2, TreePine,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api, ApiClientError } from "@/lib/client/api";
import { useAppStore } from "@/lib/client/store";
import { EmptyState, Spinner, StatCard } from "@/components/shared/Primitives";
import { StatusBadge } from "@/components/shared/Badges";
import { AreaChartCard, PieChartCard } from "@/components/shared/Charts";
import { ActivityDetailDialog } from "@/components/shared/ActivityDetailDialog";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface DashboardSummary {
  total: number; verified: number; pending: number; rejected: number; correction: number; drafts: number;
  treesPlanted: number; treesSurviving: number; wasteCollectedKg: number; wasteRecycledKg: number;
  volunteerHours: number; participants: number;
}
interface DashboardData {
  summary: DashboardSummary;
  charts: {
    monthly: { label: string; activities: number; verified: number }[];
    verification: { name: string; value: number }[];
  };
  recent: { id: string; code: string; title: string; status: string; date: string; category: { name: string; color: string | null }; user?: { fullName: string } }[];
}
interface AchievementBadge {
  key: string; title: string; icon: string; color: string;
  earned: boolean; awardedAt: string | null; note: string | null;
}
interface FeedbackItem {
  id: string; code: string; title: string; status: string;
  rejectionReason: string | null; correctionNote: string | null;
  category: { name: string; color: string | null };
}

function fmtDate(d: string | Date): string {
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function errMessage(e: unknown, fallback: string): string {
  return e instanceof ApiClientError ? e.message : fallback;
}

export function VolunteerDashboard() {
  const { user, navigate } = useAppStore();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [badges, setBadges] = useState<AchievementBadge[] | null>(null);
  const [feedback, setFeedback] = useState<FeedbackItem[] | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await api.get<DashboardData>("/api/dashboard");
      setData(d);
    } catch (e) {
      toast.error(errMessage(e, "Could not load your dashboard"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    let alive = true;
    api.get<{ badges: AchievementBadge[] }>("/api/achievements")
      .then((r) => alive && setBadges(r.badges))
      .catch(() => undefined);
    api.get<{ items: FeedbackItem[] }>("/api/activities?pageSize=50")
      .then((r) => {
        if (!alive) return;
        setFeedback(r.items.filter((a) => a.status === "REJECTED" || a.status === "CORRECTION"));
      })
      .catch(() => alive && setFeedback([]));
    return () => {
      alive = false;
    };
  }, [load]);

  const firstName = (user?.fullName ?? "Volunteer").split(" ")[0];
  const earnedBadges = (badges ?? []).filter((b) => b.earned);
  const pendingTotal = (data?.summary.pending ?? 0) + (data?.summary.correction ?? 0);

  const refetchAll = useCallback(() => {
    load();
    api.get<{ badges: AchievementBadge[] }>("/api/achievements").then((r) => setBadges(r.badges)).catch(() => undefined);
    api.get<{ items: FeedbackItem[] }>("/api/activities?pageSize=50")
      .then((r) => setFeedback(r.items.filter((a) => a.status === "REJECTED" || a.status === "CORRECTION")))
      .catch(() => undefined);
  }, [load]);

  return (
    <div className="space-y-6">
      {/* ============ Welcome banner ============ */}
      <div className="relative overflow-hidden rounded-2xl border shadow-[0_18px_44px_-24px_rgba(6,59,43,0.55)]">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url(/images/hero/hero-river.jpg)" }}
          role="img"
          aria-label="A river flowing through a green valley"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#063B2B]/92 via-[#063B2B]/65 to-[#063B2B]/25" />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 p-6 sm:p-7">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="t-page text-white">
                Assalam-o-Alaikum, {firstName}
              </h1>
              {user?.volunteerCode && (
                <span className="rounded-full border border-[#D8B34A]/60 bg-[#D8B34A]/90 px-2.5 py-0.5 font-mono text-xs font-bold text-[#063B2B]">
                  {user.volunteerCode}
                </span>
              )}
            </div>
            <p className="mt-1.5 text-sm text-white/80">
              {user?.createdAt ? `Member since ${fmtDate(user.createdAt)} • ` : ""}
              Thank you for serving a cleaner, greener Malakand.
            </p>
          </div>
          <Button className="btn-gold h-11 rounded-full px-5 text-[#063B2B]" onClick={() => navigate("submit-activity")}>
            <PlusCircle className="h-4 w-4" /> Submit New Activity
          </Button>
        </div>
      </div>

      {loading && !data ? (
        <Spinner />
      ) : !data ? (
        <EmptyState icon={ClipboardList} title="Dashboard unavailable" hint="Please refresh the page to try again." />
      ) : (
        <>
          {/* ============ Stat cards ============ */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
            <StatCard accent label="Total submissions" value={data.summary.total.toLocaleString()} icon={ClipboardList} theme="forest" />
            <StatCard label="Verified" value={data.summary.verified.toLocaleString()} icon={ClipboardCheck} theme="river" />
            <StatCard label="Pending" value={pendingTotal.toLocaleString()} icon={Clock} theme="gold" hint="Awaiting review or correction" />
            <StatCard label="Trees planted" value={data.summary.treesPlanted.toLocaleString()} icon={TreePine} theme="leaf" />
            <StatCard label="Waste collected" value={`${Math.round(data.summary.wasteCollectedKg).toLocaleString()} kg`} icon={Trash2} theme="earth" />
            <StatCard label="Volunteer hours" value={data.summary.volunteerHours.toLocaleString()} icon={Sprout} theme="emerald" />
          </div>

          {/* ============ Charts ============ */}
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="rounded-2xl border-border/70">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-extrabold">My activity trend</CardTitle>
                <p className="text-xs text-muted-foreground">Submitted vs verified activities, last 12 months</p>
              </CardHeader>
              <CardContent>
                <AreaChartCard
                  data={data.charts.monthly}
                  series={[
                    { key: "activities", name: "Submitted", color: "#087F5B" },
                    { key: "verified", name: "Verified", color: "#D8B34A" },
                  ]}
                  height={240}
                />
              </CardContent>
            </Card>
            <Card className="rounded-2xl border-border/70">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-extrabold">Verification breakdown</CardTitle>
                <p className="text-xs text-muted-foreground">Where your records stand in the review pipeline</p>
              </CardHeader>
              <CardContent>
                <PieChartCard data={data.charts.verification} height={240} />
              </CardContent>
            </Card>
          </div>

          {/* ============ Achievements strip ============ */}
          <Card className="rounded-2xl border-[#D8B34A]/40 bg-gradient-to-br from-[#D8B34A]/10 to-card">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-base font-extrabold">
                  <Award className="h-4.5 w-4.5 text-[#B98A1F]" /> Achievements
                </CardTitle>
                <Button variant="outline" size="sm" className="rounded-full" onClick={() => navigate("achievements")}>
                  View all achievements <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {badges === null ? (
                <Spinner className="py-6" />
              ) : earnedBadges.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#D8B34A]/50 bg-card/60">
                  <EmptyState
                    icon={Award}
                    title="Your first badge is within reach"
                    hint="Submit activities with photos and locations — each verified record moves you closer to your first achievement."
                  />
                  <div className="pb-6 text-center">
                    <Button size="sm" className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90" onClick={() => navigate("achievements")}>
                      See how to earn badges
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {earnedBadges.map((b) => (
                    <span
                      key={b.key}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#D8B34A]/50 bg-[#D8B34A]/20 px-3 py-1.5 text-xs font-bold text-[#8a6a10]"
                      title={b.note ?? b.title}
                    >
                      <Award className="h-3.5 w-3.5" /> {b.title}
                    </span>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* ============ Recent submissions + Reviewer feedback ============ */}
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="rounded-2xl border-border/70">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-extrabold">Recent submissions</CardTitle>
                <p className="text-xs text-muted-foreground">Your latest activity records — tap any row for full details</p>
              </CardHeader>
              <CardContent>
                {data.recent.length === 0 ? (
                  <EmptyState
                    icon={ClipboardList}
                    title="No activities yet"
                    hint="Record your first community activity and it will appear here."
                  />
                ) : (
                  <ul className="max-h-96 divide-y overflow-y-auto custom-scrollbar">
                    {data.recent.map((a) => (
                      <li key={a.id}>
                        <button
                          className="flex w-full items-center gap-3 px-1 py-3 text-left transition hover:bg-muted/60"
                          onClick={() => {
                            setDetailId(a.id);
                            setDetailOpen(true);
                          }}
                          aria-label={`Open activity ${a.title}`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className="rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                                style={{ background: a.category?.color ?? "#087F5B" }}
                              >
                                {a.category?.name}
                              </span>
                              <StatusBadge status={a.status} />
                            </div>
                            <p className="mt-1.5 truncate text-sm font-bold text-foreground">{a.title}</p>
                            <p className="text-[11px] text-muted-foreground">
                              {fmtDate(a.date)} • <span className="font-mono">{a.code}</span>
                            </p>
                          </div>
                          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/70">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base font-extrabold">
                  <MessageSquareWarning className="h-4.5 w-4.5 text-primary" /> Reviewer feedback
                </CardTitle>
                <p className="text-xs text-muted-foreground">Open corrections and rejections that need your attention</p>
              </CardHeader>
              <CardContent>
                {feedback === null ? (
                  <Spinner className="py-6" />
                ) : feedback.length === 0 ? (
                  <EmptyState
                    icon={ClipboardCheck}
                    title="No open feedback — great work!"
                    hint="All of your submissions have passed review without any pending corrections."
                  />
                ) : (
                  <ul className="max-h-96 divide-y overflow-y-auto custom-scrollbar">
                    {feedback.map((a) => (
                      <li key={a.id} className="py-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-foreground">{a.title}</p>
                            <p className="text-[11px] text-muted-foreground">
                              <span className="font-mono">{a.code}</span> • {a.category?.name}
                            </p>
                          </div>
                          <StatusBadge status={a.status} />
                        </div>
                        <div
                          className={cn(
                            "mt-2 rounded-lg border p-2.5 text-sm",
                            a.status === "REJECTED" ? "border-red-200 bg-red-50 text-red-900" : "border-orange-200 bg-orange-50 text-orange-900"
                          )}
                        >
                          <p className="font-bold">{a.status === "REJECTED" ? "Reviewer note:" : "Correction requested:"}</p>
                          <p className="mt-0.5">{a.rejectionReason ?? a.correctionNote}</p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-2 rounded-full"
                          onClick={() => {
                            setDetailId(a.id);
                            setDetailOpen(true);
                          }}
                        >
                          Open activity
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}

      <ActivityDetailDialog
        activityId={detailId}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onChanged={refetchAll}
      />
    </div>
  );
}

export default VolunteerDashboard;
