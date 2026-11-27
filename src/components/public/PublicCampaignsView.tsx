"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Megaphone, MapPin, User, Users, CalendarDays, Target, BadgeCheck,
  ClipboardCheck, CheckCircle2, Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { api, ApiClientError } from "@/lib/client/api";
import { useAppStore } from "@/lib/client/store";
import { Spinner, EmptyState } from "@/components/shared/Primitives";
import { CampaignStatusBadge } from "@/components/shared/Badges";

/** Deterministic photo banner per campaign category (illustrative Unsplash imagery — not actual campaign photos). */
function campaignPhoto(c: PublicCampaign): string {
  const cat = typeof c.category === "string" ? c.category : c.category?.name ?? "";
  const title = c.title ?? "";
  const hay = `${cat} ${title}`.toLowerCase();
  if (hay.includes("plant") || hay.includes("tree") || hay.includes("forest")) return "/images/tree-plantation/tree-nursery.jpg";
  if (hay.includes("waste") || hay.includes("recycl") || hay.includes("clean") || hay.includes("litter") || hay.includes("plastic")) return "/images/cleanliness/clean-bins-segregation.jpg";
  if (hay.includes("water") || hay.includes("river") || hay.includes("spring")) return "/images/water/water-lake-dock.jpg";
  if (hay.includes("awareness") || hay.includes("education")) return "/images/nature/nature-sun-leaves.jpg";
  return "/images/nature/nature-glen.jpg";
}

function categoryName(c: PublicCampaign): string {
  return typeof c.category === "string" ? c.category : c.category?.name ?? "";
}

interface PublicCampaign {
  id: string;
  title: string;
  description: string;
  objectives?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  location?: string | null;
  targetParticipants?: number | null;
  status: string;
  category?: { id: string; name: string; color?: string | null; icon?: string | null } | string | null;
  coordinatorName?: string | null;
  joinedCount?: number | null;
  verifiedActivities?: number | null;
}

function fmtDate(d?: string | null): string {
  if (!d) return "—";
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function objectiveList(objectives?: string | null): string[] {
  if (!objectives) return [];
  return objectives
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);
}

export default function PublicCampaignsView() {
  const { user, navigate } = useAppStore();
  const [campaigns, setCampaigns] = useState<PublicCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [joiningId, setJoiningId] = useState<string | null>(null);

  const load = useCallback(() => {
    let alive = true;
    api.get<{ campaigns: PublicCampaign[] }>("/api/public/campaigns")
      .then((d) => {
        if (!alive) return;
        setCampaigns((d.campaigns ?? []).filter((c) => c.status !== "CANCELLED"));
      })
      .catch((e) => {
        if (alive) toast.error(e instanceof ApiClientError ? e.message : "Could not load campaigns");
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const cleanup = load();
    return cleanup;
  }, [load]);

  async function join(c: PublicCampaign) {
    if (!user) {
      toast.info("Please register or login to join campaigns");
      navigate("register");
      return;
    }
    setJoiningId(c.id);
    try {
      await api.post(`/api/campaigns/${c.id}/register`);
      toast.success(`You have joined "${c.title}". The campaign coordinator will keep you updated.`);
      load();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not join the campaign");
    } finally {
      setJoiningId(null);
    }
  }

  const active = campaigns.filter((c) => c.status === "ACTIVE" || c.status === "PLANNED");
  const completed = campaigns.filter((c) => c.status === "COMPLETED");

  return (
    <div className="bg-background">
      {/* ============ HEADER ============ */}
      <section className="section-pad bg-secondary/40 pb-0">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full border border-primary/20 bg-secondary px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              Public campaigns
            </span>
            <h1 className="mt-3 t-h1 text-foreground">
              Join a movement, not just an activity
            </h1>
            <p className="mt-3 text-muted-foreground">
              Campaigns mobilize many volunteers around one environmental goal — a district-wide cleanliness week,
              a plantation drive, a recycling push. Register to take part and record your contribution under the
              campaign banner.
            </p>
          </div>
        </div>
      </section>

      {/* ============ ACTIVE CAMPAIGNS ============ */}
      <section className="section-pad bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="t-h3 text-foreground">Active &amp; upcoming campaigns</h2>
          {loading ? (
            <Spinner className="py-16" />
          ) : active.length === 0 ? (
            <EmptyState
              icon={Megaphone}
              title="No active campaigns right now"
              hint="New campaigns are announced here as soon as administrators launch them. Check back soon or join as a volunteer to be notified."
            />
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {active.map((c) => {
                const target = c.targetParticipants ?? 0;
                const joined = c.joinedCount ?? 0;
                const pct = target > 0 ? Math.min(100, Math.round((joined / target) * 100)) : 0;
                const objectives = objectiveList(c.objectives);
                return (
                  <article key={c.id} className="card-hover flex flex-col overflow-hidden rounded-2xl border bg-card">
                    <div className="relative h-28 overflow-hidden">
                      <div
                        className="absolute inset-0 bg-cover bg-center transition duration-300 group-hover:scale-105"
                        style={{ backgroundImage: `url(${campaignPhoto(c)})` }}
                        role="img"
                        aria-label={`Illustrative photograph for campaign: ${c.title}`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#063B2B]/75 via-[#063B2B]/20 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3">
                        <h3 className="line-clamp-2 text-sm font-extrabold leading-snug text-white drop-shadow-sm">{c.title}</h3>
                        <CampaignStatusBadge status={c.status} />
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      {categoryName(c) && (
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{categoryName(c)}</p>
                      )}
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{c.description}</p>

                    {objectives.length > 0 && (
                      <ul className="mt-3 space-y-1">
                        {objectives.map((o, i) => (
                          <li key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                            <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-primary" />
                            <span className="line-clamp-1">{o}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                      <p className="flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5 shrink-0 text-primary" />
                        {fmtDate(c.startDate)} — {fmtDate(c.endDate)}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
                        {c.location ?? "Division-wide"}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 shrink-0 text-primary" />
                        Coordinator: {c.coordinatorName ?? "—"}
                      </p>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="flex items-center gap-1 text-foreground/80">
                          <Users className="h-3.5 w-3.5 text-primary" /> {joined.toLocaleString()} joined
                          {target > 0 && <span className="font-normal text-muted-foreground"> of {target.toLocaleString()}</span>}
                        </span>
                        <span className="tabular-nums text-muted-foreground">{target > 0 ? `${pct}%` : ""}</span>
                      </div>
                      {target > 0 && <Progress className="mt-2" value={pct} aria-label={`${pct}% of participant target reached`} />}
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                        <ClipboardCheck className="h-3.5 w-3.5" /> {c.verifiedActivities ?? 0} verified activities
                      </span>
                      <Button
                        size="sm"
                        className="rounded-full bg-primary hover:bg-primary/90"
                        disabled={joiningId === c.id}
                        onClick={() => join(c)}
                        aria-label={`Join campaign ${c.title}`}
                      >
                        {joiningId === c.id ? "Joining…" : "Join"}
                      </Button>
                    </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <p className="mt-6 text-xs text-muted-foreground">
            Demo deployment — records are fictional sample data. Campaign photographs are illustrative imagery, not
            pictures of actual campaign sites.
          </p>
        </div>
      </section>

      {/* ============ COMPLETED CAMPAIGNS ============ */}
      {!loading && completed.length > 0 && (
        <section className="section-pad bg-secondary/40">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="t-h3 text-foreground">Completed campaigns</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Archived campaigns and their verified outcomes remain part of the public record.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {completed.map((c) => (
                <article key={c.id} className="rounded-2xl border bg-card/70 p-5 opacity-90">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold leading-snug text-foreground/80">{c.title}</h3>
                    <CampaignStatusBadge status={c.status} />
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{c.description}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-semibold text-muted-foreground">
                    <span>{fmtDate(c.startDate)} — {fmtDate(c.endDate)}</span>
                    <span className="inline-flex items-center gap-1">
                      <BadgeCheck className="h-3 w-3" /> {c.verifiedActivities ?? 0} verified
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Target className="h-3 w-3" /> {c.joinedCount ?? 0} joined
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============ HOW JOINING WORKS ============ */}
      <section className="section-pad bg-forest text-forest-foreground">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10">
              <Info className="h-6 w-6 text-[#D8B34A]" />
            </div>
            <h2 className="mt-4 t-page text-white">How joining works</h2>
            <p className="mt-3 text-forest-foreground/80">
              Register on the platform, join a campaign with one click, then submit your activities under the
              campaign banner. Coordinators verify every submission, and verified records count towards the
              campaign&apos;s public outcome.
            </p>
            {!user && (
              <Button size="lg" className="mt-6 rounded-full bg-[#D8B34A] px-8 text-[#063B2B] hover:bg-[#D8B34A]/90" onClick={() => navigate("register")}>
                Register to join
              </Button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
