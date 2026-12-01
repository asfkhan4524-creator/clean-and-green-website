"use client";

import { useEffect, useState } from "react";
import {
  ClipboardCheck, TreePine, Trash2, Recycle, Clock, Users, MapPin, Ruler,
  BarChart3, Globe2, Award, Printer, ShieldCheck, Leaf,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { api, ApiClientError } from "@/lib/client/api";
import { useAppStore } from "@/lib/client/store";
import { StatCard, Spinner, EmptyState } from "@/components/shared/Primitives";
import { AreaChartCard } from "@/components/shared/Charts";

interface PublicStats {
  verifiedActivities: number;
  volunteers: number;
  treesPlanted: number;
  wasteCollectedKg: number;
  wasteRecycledKg: number;
  volunteerHours: number;
  participants: number;
  areaCleanedSqm: number;
  locationsCleaned: number;
  districtsEngaged: number;
  localities: number;
  monthly: { key: string; label: string; activities: number; trees: number; waste: number }[];
}

interface LeaderboardData {
  enabled: boolean;
  volunteers: {
    rank: number; name: string; code?: string | null; district?: string | null;
    verifiedActivities: number; treesPlanted: number; wasteCollectedKg?: number;
    volunteerHours: number; participants?: number;
  }[];
  localities: {
    rank: number; name: string; tehsil?: string | null; district?: string | null; verifiedActivities: number;
  }[];
}

function kg(v: number): string {
  return Math.round(v).toLocaleString();
}

export default function ImpactView() {
  const { settings } = useAppStore();
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    Promise.allSettled([
      api.get<PublicStats>("/api/public/stats"),
      api.get<LeaderboardData>("/api/public/leaderboard"),
    ]).then(([r1, r2]) => {
      if (!alive) return;
      if (r1.status === "fulfilled") {
        setStats(r1.value);
      } else {
        toast.error(r1.reason instanceof ApiClientError ? r1.reason.message : "Could not load statistics");
      }
      if (r2.status === "fulfilled") {
        setLeaderboard(r2.value);
      } else {
        toast.error(r2.reason instanceof ApiClientError ? r2.reason.message : "Could not load leaderboard");
      }
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const statCards = stats ? [
    { label: "Verified activities", value: stats.verifiedActivities, icon: ClipboardCheck },
    { label: "Registered volunteers", value: stats.volunteers, icon: Users },
    { label: "Trees planted", value: stats.treesPlanted, icon: TreePine },
    { label: "Waste collected (kg)", value: kg(stats.wasteCollectedKg), icon: Trash2 },
    { label: "Waste recycled (kg)", value: kg(stats.wasteRecycledKg), icon: Recycle },
    { label: "Volunteer hours", value: kg(stats.volunteerHours), icon: Clock },
    { label: "Participants mobilized", value: stats.participants, icon: Users },
    { label: "Area cleaned (m²)", value: kg(stats.areaCleanedSqm), icon: Ruler },
    { label: "Locations cleaned", value: stats.locationsCleaned, icon: MapPin },
    { label: "Districts engaged", value: stats.districtsEngaged, icon: Globe2 },
    { label: "Localities reached", value: stats.localities, icon: MapPin },
  ] : [];

  const monthly = (stats?.monthly ?? []).map((m) => ({
    label: m.label,
    activities: m.activities,
    trees: m.trees,
    waste: m.waste,
  }));

  return (
    <div className="bg-background">
      {/* ============ HEADER ============ */}
      <section className="section-pad relative overflow-hidden bg-secondary/40 pb-0">
        <div
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-2/5 opacity-[0.18] lg:block"
          style={{
            backgroundImage: "url(/images/nature/nature-alpine-meadow.jpg)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center lg:mx-0 lg:text-left">
            <span className="inline-flex items-center rounded-full border border-primary/20 bg-secondary px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              Impact &amp; statistics
            </span>
            <h1 className="mt-3 t-h1 text-foreground">
              Measured progress, verified by coordinators
            </h1>
            <p className="mt-3 text-muted-foreground">
              The official environmental account of Malakand Division — built exclusively from verified activities.
              {settings.platformName ? ` ${settings.platformName}` : ""}
            </p>
          </div>
        </div>
      </section>

      {/* ============ PRINTABLE REPORT ============ */}
      <section className="section-pad bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <h2 className="t-h3 text-foreground">Public impact report</h2>
            <Button
              variant="outline"
              className="no-print rounded-full"
              onClick={() => window.print()}
              aria-label="Print this report"
            >
              <Printer className="h-4 w-4" /> Print report
            </Button>
          </div>

          {loading ? (
            <Spinner className="py-16" />
          ) : (
            <div className="print-report mt-6 space-y-10">
              {/* Overview stats */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Division-wide overview</h3>
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {statCards.map((s, i) => (
                    <StatCard
                      key={i}
                      label={s.label}
                      value={typeof s.value === "number" ? s.value.toLocaleString() : s.value}
                      icon={s.icon}
                      accent={i === 0}
                    />
                  ))}
                </div>
                <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  Verified-only transparency note — official figures include verified activities only; unverified
                  records never count towards these statistics.
                </p>
              </div>

              {/* Charts */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Monthly trends</h3>
                <div className="mt-4 grid gap-5 lg:grid-cols-2">
                  <div className="rounded-2xl border bg-card p-5 sm:p-6">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="h-4.5 w-4.5 text-primary" />
                      <h4 className="t-h3 text-foreground">Activities per month</h4>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">Verified activities recorded each month.</p>
                    <div className="mt-4">
                      <AreaChartCard
                        data={monthly}
                        series={[{ key: "activities", name: "Verified activities", color: "#087F5B" }]}
                        height={260}
                      />
                    </div>
                  </div>
                  <div className="rounded-2xl border bg-card p-5 sm:p-6">
                    <div className="flex items-center gap-2">
                      <Leaf className="h-4.5 w-4.5 text-[#B98A1F]" />
                      <h4 className="t-h3 text-foreground">Plantation &amp; waste</h4>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Trees planted (gold) and waste collected in kilograms, by month — shown in separate charts for
                      honest scale comparison.
                    </p>
                    <div className="mt-4">
                      <AreaChartCard
                        data={monthly}
                        series={[{ key: "trees", name: "Trees planted", color: "#D8B34A" }]}
                        height={260}
                      />
                    </div>
                    <div className="mt-2">
                      <AreaChartCard
                        data={monthly}
                        series={[{ key: "waste", name: "Waste collected (kg)", color: "#087F5B" }]}
                        height={200}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Leaderboard */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Community leaderboards</h3>
                {leaderboard && !leaderboard.enabled ? (
                  <div className="mt-4 rounded-2xl border bg-card">
                    <EmptyState
                      icon={Award}
                      title="Leaderboards are currently disabled"
                      hint="Administrators can publish volunteer and locality rankings from the platform settings. All underlying data remains verified-only."
                    />
                  </div>
                ) : leaderboard && leaderboard.enabled ? (
                  <div className="mt-4 grid gap-5 lg:grid-cols-2">
                    {/* Top volunteers */}
                    <div className="min-w-0 rounded-2xl border bg-card p-5 sm:p-6">
                      <div className="flex items-center gap-2">
                        <Award className="h-4.5 w-4.5 text-[#B98A1F]" />
                        <h4 className="t-h3 text-foreground">Top volunteers</h4>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">Ranked by verified contributions.</p>
                      <div className="custom-scrollbar mt-4 max-h-96 overflow-y-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="w-12">#</TableHead>
                              <TableHead>Name</TableHead>
                              <TableHead>District</TableHead>
                              <TableHead className="text-right">Verified</TableHead>
                              <TableHead className="text-right">Trees</TableHead>
                              <TableHead className="text-right">Hours</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {leaderboard.volunteers.map((v) => (
                              <TableRow key={v.rank}>
                                <TableCell className="font-extrabold tabular-nums text-[#B98A1F]">{v.rank}</TableCell>
                                <TableCell className="font-semibold">{v.name}</TableCell>
                                <TableCell className="text-muted-foreground">{v.district ?? "—"}</TableCell>
                                <TableCell className="text-right tabular-nums">{v.verifiedActivities}</TableCell>
                                <TableCell className="text-right tabular-nums">{v.treesPlanted.toLocaleString()}</TableCell>
                                <TableCell className="text-right tabular-nums">{kg(v.volunteerHours ?? 0)}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                        {leaderboard.volunteers.length === 0 && (
                          <p className="py-6 text-center text-sm text-muted-foreground">
                            No volunteer rankings yet — rankings appear once volunteers accumulate verified activities.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Most active localities */}
                    <div className="min-w-0 rounded-2xl border bg-card p-5 sm:p-6">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4.5 w-4.5 text-primary" />
                        <h4 className="t-h3 text-foreground">Most active localities</h4>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">Villages and towns by verified activity count.</p>
                      <div className="custom-scrollbar mt-4 max-h-96 overflow-y-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="w-12">#</TableHead>
                              <TableHead>Locality</TableHead>
                              <TableHead>Tehsil</TableHead>
                              <TableHead>District</TableHead>
                              <TableHead className="text-right">Verified</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {leaderboard.localities.map((l) => (
                              <TableRow key={l.rank}>
                                <TableCell className="font-extrabold tabular-nums text-[#B98A1F]">{l.rank}</TableCell>
                                <TableCell className="font-semibold">{l.name}</TableCell>
                                <TableCell className="text-muted-foreground">{l.tehsil ?? "—"}</TableCell>
                                <TableCell className="text-muted-foreground">{l.district ?? "—"}</TableCell>
                                <TableCell className="text-right tabular-nums">{l.verifiedActivities}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                        {leaderboard.localities.length === 0 && (
                          <p className="py-6 text-center text-sm text-muted-foreground">
                            No locality rankings yet.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 rounded-2xl border bg-card">
                    <EmptyState
                      icon={Award}
                      title="Leaderboard unavailable"
                      hint="Ranking data could not be loaded. Statistics above remain accurate and verified-only."
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
