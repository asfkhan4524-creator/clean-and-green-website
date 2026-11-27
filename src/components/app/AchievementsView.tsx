"use client";

import { useEffect, useState } from "react";
import {
  Award, ClipboardCheck, Recycle, ShieldCheck, Sparkles, Sprout, TreePine, Users,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { api, ApiClientError } from "@/lib/client/api";
import { EmptyState, Spinner, StatCard } from "@/components/shared/Primitives";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface StatsDTO {
  verifiedCount: number;
  cleanlinessCount: number;
  treesPlanted: number;
  wasteRecycledKg: number;
  participants: number;
  activeMonths: number;
}
interface BadgeDTO {
  key: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  requirement: string;
  earned: boolean;
  awardedAt: string | null;
  note: string | null;
}

const BADGE_ICONS: Record<string, React.ElementType> = {
  award: Award,
  sparkles: Sparkles,
  tree: TreePine,
  recycle: Recycle,
  users: Users,
  shield: ShieldCheck,
};

function progressHint(key: string, stats: StatsDTO): string {
  switch (key) {
    case "GREEN_CHAMPION":
      return `${stats.verifiedCount}/20 verified activities`;
    case "CLEANLINESS_HERO":
      return `${stats.cleanlinessCount}/10 verified cleanliness activities`;
    case "PLANTATION_AMBASSADOR":
      return `${stats.treesPlanted.toLocaleString()}/300 trees planted`;
    case "RECYCLING_CHAMPION":
      return `${Math.round(stats.wasteRecycledKg).toLocaleString()}/200 kg recycled`;
    case "COMMUNITY_LEADER":
      return `${stats.participants.toLocaleString()}/200 participants mobilized`;
    case "ENVIRONMENTAL_GUARDIAN":
      return `${stats.activeMonths}/6 active months`;
    default:
      return "";
  }
}

function fmtDate(d: string | null): string {
  if (!d) return "";
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function AchievementsView() {
  const [stats, setStats] = useState<StatsDTO | null>(null);
  const [badges, setBadges] = useState<BadgeDTO[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    api.get<{ stats: StatsDTO; badges: BadgeDTO[] }>("/api/achievements")
      .then((r) => {
        if (!alive) return;
        setStats(r.stats);
        setBadges(r.badges);
      })
      .catch((e) => {
        if (alive) toast.error(e instanceof ApiClientError ? e.message : "Could not load your achievements");
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const earned = (badges ?? []).filter((b) => b.earned).length;
  const totalBadges = badges?.length ?? 6;
  const pct = totalBadges > 0 ? Math.round((earned / totalBadges) * 100) : 0;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* ============ Page header ============ */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="t-page text-foreground">Achievements</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Recognition earned through verified community work — every badge counts only verified contributions.
          </p>
        </div>
        <div className="min-w-[220px] flex-1 sm:max-w-xs">
          <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
            <span className="text-foreground">{earned} of {totalBadges} badges earned</span>
            <span className="text-[#B98A1F]">{pct}%</span>
          </div>
          <Progress value={pct} className="h-2.5 bg-secondary" aria-label="Badge progress" />
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : !stats || !badges ? (
        <EmptyState icon={Award} title="Achievements unavailable" hint="Please refresh the page to try again." />
      ) : (
        <>
          {/* ============ Stats summary ============ */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <StatCard accent label="Verified activities" value={stats.verifiedCount.toLocaleString()} icon={ClipboardCheck} />
            <StatCard label="Trees planted" value={stats.treesPlanted.toLocaleString()} icon={TreePine} />
            <StatCard label="Kg recycled" value={Math.round(stats.wasteRecycledKg).toLocaleString()} icon={Recycle} />
            <StatCard label="Participants mobilized" value={stats.participants.toLocaleString()} icon={Users} />
            <StatCard label="Active months" value={stats.activeMonths.toLocaleString()} icon={Sprout} />
          </div>

          {/* ============ Badges grid ============ */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {badges.map((b) => {
              const Icon = BADGE_ICONS[b.icon] ?? Award;
              const hint = progressHint(b.key, stats);
              return (
                <Card
                  key={b.key}
                  className={cn(
                    "rounded-2xl border-border/70 transition",
                    b.earned
                      ? "border-[#D8B34A]/50 ring-1 ring-[#D8B34A]/40"
                      : "opacity-80 grayscale-[60%]"
                  )}
                >
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <div
                        className={cn(
                          "flex h-14 w-14 shrink-0 items-center justify-center rounded-full",
                          b.earned && "ring-2 ring-[#D8B34A]/50 ring-offset-2 ring-offset-card"
                        )}
                        style={{ background: `${b.color}1F`, color: b.earned ? b.color : "#8b948d" }}
                        aria-hidden
                      >
                        <Icon className="h-7 w-7" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-base font-extrabold text-foreground">{b.title}</p>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{b.description}</p>
                      </div>
                    </div>

                    <div className="mt-4">
                      {b.earned ? (
                        <>
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D8B34A]/50 bg-[#D8B34A]/20 px-3 py-1 text-xs font-bold text-[#8a6a10]">
                            <Award className="h-3.5 w-3.5" /> Earned {fmtDate(b.awardedAt)}
                          </span>
                          {b.note && <p className="mt-2 text-xs text-muted-foreground">{b.note}</p>}
                        </>
                      ) : (
                        <>
                          <p className="rounded-lg bg-muted px-3 py-2 text-xs font-semibold text-foreground/80">
                            How to earn: {b.requirement}
                          </p>
                          {hint && (
                            <p className="mt-2 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                              Progress: {hint}
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* ============ Motivation ============ */}
          <div className="rounded-2xl border border-[#D8B34A]/40 bg-gradient-to-br from-[#D8B34A]/10 to-card p-6 text-center">
            <p className="text-base font-extrabold text-foreground">
              {earned === 0
                ? "Every verified activity is a step toward your first badge — start today."
                : earned === totalBadges
                  ? "You have earned every badge — you are a true champion of Malakand. Keep leading the way."
                  : `${totalBadges - earned} more badge${totalBadges - earned === 1 ? "" : "s"} to go — every verified activity brings you closer.`}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Badges are awarded automatically when your verified work meets the requirement.
            </p>
          </div>
        </>
      )}
    </div>
  );
}

export default AchievementsView;
