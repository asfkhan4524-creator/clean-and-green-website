"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Recycle, Trash2, Users, MapPin, ArrowRight, TreePine, Clock,
  Award, ClipboardCheck, Camera, HeartHandshake, Leaf, Landmark, BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/client/api";
import { useAppStore } from "@/lib/client/store";
import { useT } from "@/lib/client/i18n";
import { SectionTitle, Spinner } from "@/components/shared/Primitives";
import { MapView } from "@/components/shared/MapView";
import { Icon3D, Feature3D } from "@/components/shared/Icon3D";
import { Icon3DImage, Icon3DImageTile, pillarAsset } from "@/components/shared/Icon3DImage";
import {
  HOME_SERVICE_FEATURES,
  GALLERY_ILLUSTRATIVE,
  activityFallbackSrc,
  campaignBannerSrc,
} from "@/config/environmentalAssets";

function fmt(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 10_000) return `${(n / 1000).toFixed(1)}k`;
  return n.toLocaleString();
}

export function HomeView() {
  const { navigate, settings, user } = useAppStore();
  const { t } = useT();
  const [stats, setStats] = useState<any>(null);
  const [pillars, setPillars] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [leaders, setLeaders] = useState<any[]>([]);
  const [markers, setMarkers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    Promise.allSettled([
      api.get("/api/public/stats"),
      api.get("/api/pillars"),
      api.get("/api/public/activities?pageSize=6"),
      api.get("/api/public/campaigns"),
      api.get("/api/public/leaderboard"),
      api.get("/api/map"),
    ]).then(([r1, r2, r3, r4, r5, r6]) => {
      if (!alive) return;
      if (r1.status === "fulfilled") setStats(r1.value);
      if (r2.status === "fulfilled") setPillars(r2.value.pillars.filter((p: any) => p.active));
      if (r3.status === "fulfilled") setActivities(r3.value.items);
      if (r4.status === "fulfilled") setCampaigns(r4.value.campaigns.filter((c: any) => c.status !== "CANCELLED").slice(0, 3));
      if (r5.status === "fulfilled" && r5.value.enabled) setLeaders(r5.value.volunteers.slice(0, 3));
      if (r6.status === "fulfilled") {
        setMarkers(r6.value.items.slice(0, 120).map((a: any) => ({
          id: a.id, lat: a.lat, lng: a.lng, title: a.title, color: a.category?.color ?? "#087F5B",
          label: a.category?.name?.slice(0, 3), photoId: a.photos?.[0]?.id ?? null,
          meta: `${a.district?.name ?? ""} • ${new Date(a.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`,
        })));
      }
      setLoading(false);
    });
    const t1 = setTimeout(() => alive && api.get("/api/public/stats").then((s) => setStats(s)).catch(() => undefined), 25000);
    return () => {
      alive = false;
      clearTimeout(t1);
    };
  }, []);

  return (
    <div>
      {/* ============ HERO ============ */}
      <section className="relative flex min-h-[86vh] items-center overflow-hidden">
        <Image
          src="/images/hero/hero-valley.jpg"
          alt="Green mountains of Malakand Division"
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 hero-overlay" />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-white backdrop-blur">
              <Leaf className="h-3.5 w-3.5 text-[#D8B34A]" />
              {t("heroEyebrow")}
            </span>
            <h1 className="t-display mt-5 text-white">
              {t("heroT1")}<span className="text-[#7ED0A3]">{t("heroC1")}</span>{t("heroT2")}<span className="text-[#D8B34A]">{t("heroC2")}</span>{t("heroT3")}
            </h1>
            <p className="t-lead mt-5 max-w-xl text-white/85">
              {settings.tagline ?? "Together for a Cleaner, Greener and Climate-Resilient Malakand"} — {t("heroSubTail")}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {user ? (
                <Button size="lg" className="btn-premium rounded-full px-7 text-primary-foreground" onClick={() => navigate("dashboard")}>
                  {t("openDashboard")} <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button size="lg" className="btn-premium rounded-full px-7 text-primary-foreground" onClick={() => navigate("register")}>
                  <HeartHandshake className="h-4.5 w-4.5" /> {t("joinVolunteer")}
                </Button>
              )}
              <Button size="lg" variant="outline" className="rounded-full border-white/40 bg-white/10 px-7 text-white backdrop-blur transition-all hover:-translate-y-0.5 hover:bg-white/20 hover:text-white hover:shadow-[0_10px_24px_-10px_rgba(0,0,0,0.5)]" onClick={() => navigate("submit-activity")}>
                <Camera className="h-4.5 w-4.5" /> {user ? t("submitActivity") : t("reportActivity")}
              </Button>
              <Button size="lg" variant="ghost" className="rounded-full px-7 text-white/90 hover:bg-white/10 hover:text-white" onClick={() => navigate("impact")}>
                {t("exploreProgress")} <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            {/* live stat strip */}
            <div className="mt-10 grid max-w-xl grid-cols-3 gap-3">
              {[
                { label: t("statVerified"), value: stats?.verifiedActivities, icon: ClipboardCheck },
                { label: t("statTrees"), value: stats?.treesPlanted, icon: TreePine },
                { label: t("statVolunteers"), value: stats?.volunteers, icon: Users },
              ].map((s, i) => (
                <div key={i} className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur transition-transform duration-200 hover:-translate-y-1 hover:bg-white/15">
                  <s.icon className="h-4 w-4 text-[#D8B34A]" />
                  <p className="font-display mt-1.5 text-2xl font-extrabold tabular-nums tracking-[-0.02em] text-white">{s.value != null ? fmt(s.value) : "—"}</p>
                  <p className="text-[11px] font-medium text-white/70">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ IMPACT STATS ============ */}
      <section className="section-pad bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="Live environmental impact"
            title="Measured progress, verified by coordinators"
            description="Every figure below comes from verified field activities — photographs, locations and measurements reviewed by local coordinators before counting."
          />
          {!stats && loading ? (
            <Spinner />
          ) : (
            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { label: "Activities verified", value: stats?.verifiedActivities ?? 0, icon: ClipboardCheck, theme: "river" },
                { label: "Trees planted", value: stats?.treesPlanted ?? 0, icon: TreePine, theme: "leaf" },
                { label: "Waste collected (kg)", value: stats?.wasteCollectedKg ?? 0, icon: Trash2, theme: "earth" },
                { label: "Waste recycled (kg)", value: stats?.wasteRecycledKg ?? 0, icon: Recycle, theme: "emerald" },
                { label: "Volunteer hours", value: stats?.volunteerHours ?? 0, icon: Clock, theme: "gold" },
                { label: "Localities engaged", value: stats?.localities ?? 0, icon: MapPin, theme: "forest" },
              ].map((s, i) => (
                <div key={i} className="card-hover rounded-xl border bg-card p-5 text-center">
                  <div className="mx-auto w-fit rounded-xl bg-gradient-to-b from-white to-secondary/70 p-1.5 shadow-[0_8px_18px_-10px_rgba(6,59,43,0.4)] ring-1 ring-border/50">
                    <Icon3D icon={s.icon} theme={s.theme as any} size="sm" />
                  </div>
                  <p className="font-display mt-3 text-2xl font-extrabold tabular-nums tracking-[-0.02em] text-foreground sm:text-[1.9rem]">{fmt(s.value)}</p>
                  <p className="mt-1 text-xs font-semibold text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>
          )}
          <p className="mt-4 text-center text-xs text-muted-foreground">
            <span className="live-dot mr-1 inline-block h-2 w-2 rounded-full bg-primary align-middle" />
            Official statistics include verified activities only — unverified records never count.
          </p>
        </div>
      </section>

      {/* ============ ENVIRONMENTAL SERVICES ============ */}
      <section className="section-pad bg-secondary/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="What we protect"
            title="Environmental action across every front"
            description="Illustrative photography of the workstreams volunteers record on the platform — cleanliness, recycling, plantation and water care."
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {HOME_SERVICE_FEATURES.map((f) => (
              <button
                key={f.key}
                type="button"
                className="card-hover group overflow-hidden rounded-2xl border bg-card text-left"
                onClick={() => navigate(f.key === "water" ? "pillars" : f.key === "trees" ? "activities" : "campaigns")}
                aria-label={`${f.title} — explore related activities`}
              >
                <div className="relative h-36 overflow-hidden">
                  <Image
                    src={f.image}
                    alt=""
                    fill
                    className="object-cover transition duration-500 group-hover:scale-105"
                    sizes="(max-width:640px) 100vw, 25vw"
                    aria-hidden="true"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#063B2B]/80 via-[#063B2B]/25 to-transparent" />
                  <div className="absolute bottom-3 left-3">
                    <Icon3DImageTile name={f.icon3d} size={40} pad={8} variant="light" label={f.title} />
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="text-base font-extrabold text-foreground">{f.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ============ PILLARS ============ */}
      <section className="section-pad bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="Environmental pillars"
            title="Three pillars, one mission"
            description="The platform grows pillar by pillar — managed and expandable through the administrative dashboard."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {pillars.map((p) => (
              <div key={p.id} className="card-hover overflow-hidden rounded-2xl border bg-card">
                <div className="h-2" style={{ background: p.color }} />
                <div className="p-6">
                  <div className="rounded-2xl bg-gradient-to-b from-white to-secondary/60 p-2 w-fit shadow-[0_10px_22px_-12px_rgba(6,59,43,0.45)] ring-1 ring-border/50">
                    <Icon3DImage name={pillarAsset(p.key)} size={64} label={`${p.title} pillar`} />
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold text-foreground">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
                  <p className="mt-4 text-xs font-semibold text-muted-foreground">{p.categories?.length ?? 0} activity categories</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Button variant="outline" className="rounded-full" onClick={() => navigate("pillars")}>
              Explore all pillars <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* ============ RECENT VERIFIED ACTIVITIES ============ */}
      <section className="section-pad bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="From the field"
            title="Recent verified activities"
            description="Real records submitted by community volunteers across the Division. (Demo deployment — records are fictional.)"
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {activities.map((a) => (
              <button key={a.id} className="card-hover group overflow-hidden rounded-2xl border bg-card text-left" onClick={() => navigate("activities")}>
                <div className="relative h-44 overflow-hidden bg-secondary">
                  {a.photos?.[0] ? (
                    <img src={`/api/photos/${a.photos[0].id}`} alt={a.photos[0].caption ?? a.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" loading="lazy" />
                  ) : (
                    <img
                      src={activityFallbackSrc(a.category?.name ?? "", a.title)}
                      alt=""
                      className="h-full w-full object-cover opacity-90 transition duration-300 group-hover:scale-105"
                      loading="lazy"
                      aria-hidden="true"
                    />
                  )}
                  <span className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold text-white" style={{ background: a.category?.color ?? "#087F5B" }}>
                    {a.category?.name}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="line-clamp-1 text-base font-bold text-foreground group-hover:text-primary">{a.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {a.district?.name} • {a.unionCouncil?.name}{a.village ? ` — ${a.village}` : ""}
                  </p>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{a.description}</p>
                  <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold text-primary">
                    {a.treesPlanted > 0 && <span className="rounded-full bg-secondary px-2 py-0.5">{a.treesPlanted} trees</span>}
                    {a.wasteCollectedKg > 0 && <span className="rounded-full bg-secondary px-2 py-0.5">{Math.round(a.wasteCollectedKg)} kg waste</span>}
                    <span className="rounded-full bg-secondary px-2 py-0.5">{a.participants} participants</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
          {loading && <Spinner />}
          <div className="mt-6 text-center">
            <Button variant="outline" className="rounded-full" onClick={() => navigate("activities")}>
              View all activities <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* ============ MAP ============ */}
      <section className="section-pad bg-forest text-forest-foreground">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#D8B34A]">
              Interactive map
            </span>
            <h2 className="mt-3 t-h1 text-white">Environmental action, mapped across the Division</h2>
            <p className="mt-3 text-forest-foreground/75">Every marker is a verified community activity — cleanliness drives, plantation sites and waste management points.</p>
          </div>
          <div className="mt-8 overflow-hidden rounded-2xl border border-white/15 shadow-2xl">
            <MapView markers={markers} height="h-[420px]" />
          </div>
          <div className="mt-5 text-center">
            <Button variant="outline" className="rounded-full border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white" onClick={() => navigate("map")}>
              Open the full map <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* ============ CAMPAIGNS + HOW IT WORKS ============ */}
      <section className="section-pad bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-primary">Active campaigns</span>
              <h2 className="mt-2 t-h1">Join a movement, not just an activity</h2>
              <div className="mt-6 space-y-4">
                {campaigns.map((c) => (
                  <div key={c.id} className="overflow-hidden rounded-xl border bg-card">
                    <div className="relative h-24 overflow-hidden">
                      <Image
                        src={campaignBannerSrc(c.title ?? "", typeof c.category === "string" ? c.category : c.category?.name ?? "")}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="(max-width:1024px) 100vw, 40vw"
                        aria-hidden="true"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#063B2B]/70 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3">
                        <h3 className="line-clamp-1 font-bold text-white drop-shadow-sm">{c.title}</h3>
                        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${c.status === "ACTIVE" ? "bg-emerald-100 text-emerald-800" : c.status === "COMPLETED" ? "bg-slate-100 text-slate-700" : "bg-sky-100 text-sky-800"}`}>
                          {c.status === "ACTIVE" ? "Active" : c.status === "COMPLETED" ? "Completed" : "Planned"}
                        </span>
                      </div>
                    </div>
                    <div className="p-5 pt-3">
                      <p className="line-clamp-2 text-sm text-muted-foreground">{c.description}</p>
                      <div className="mt-3 flex items-center gap-4 text-xs font-semibold text-muted-foreground">
                        <span>{c.joinedCount} joined</span>
                        <span>{c.verifiedActivities} verified activities</span>
                      </div>
                    </div>
                  </div>
                ))}
                <Button variant="outline" className="rounded-full" onClick={() => navigate("campaigns")}>
                  All campaigns <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-primary">How it works</span>
              <h2 className="mt-2 t-h1">From community action to official impact</h2>
              <div className="mt-6 space-y-5">
                {[
                  { icon: Camera, theme: "emerald", title: "1. Volunteers act & record", text: "A volunteer completes environmental work — a cleanup, plantation, awareness session — and records it with photographs, location and measurements." },
                  { icon: ClipboardCheck, theme: "river", title: "2. Coordinators verify", text: "The local coordinator reviews evidence and figures, then verifies the record. Rejections and corrections always carry a reason." },
                  { icon: BarChart3, theme: "gold", title: "3. The Division measures progress", text: "Verified records flow into dashboards, maps, reports and public statistics — an honest picture of environmental progress." },
                ].map((s, i) => (
                  <div key={i} className="flex gap-4">
                    <Feature3D icon={s.icon} theme={s.theme as any} size="md" className="shrink-0" />
                    <div>
                      <h3 className="font-bold text-foreground">{s.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
                    </div>
                  </div>
                ))}
              </div>
              {!user && (
                <Button className="mt-6 rounded-full bg-primary hover:bg-primary/90" onClick={() => navigate("register")}>
                  Become a volunteer <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ============ LEADERBOARD / SUCCESS STORIES ============ */}
      {leaders.length > 0 && (
        <section className="section-pad bg-secondary/40">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionTitle
              eyebrow="Community champions"
              title="This season's most active volunteers"
              description="Ranked by verified contributions only — no unverified claims ever count."
            />
            <div className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-3">
              {leaders.map((v, i) => (
                <div key={v.rank} className={`card-hover rounded-2xl border bg-card p-6 text-center ${i === 0 ? "ring-gold" : ""}`}>
                  <div className="mx-auto w-fit rounded-2xl bg-gradient-to-b from-white to-[#D8B34A]/20 p-2 shadow-[0_10px_22px_-12px_rgba(216,179,74,0.6)] ring-1 ring-[#D8B34A]/30">
                    <Icon3D icon={Award} theme="gold" size="md" />
                  </div>
                  <p className="mt-3 text-xs font-bold uppercase tracking-wider text-[#B98A1F]">#{v.rank}</p>
                  <p className="mt-1 text-lg font-extrabold text-foreground">{v.name}</p>
                  <p className="text-xs text-muted-foreground">{v.district ?? ""}</p>
                  <div className="mt-4 grid grid-cols-2 gap-2 text-center">
                    <div className="rounded-lg bg-secondary/60 p-2">
                      <p className="text-lg font-extrabold tabular-nums">{v.verifiedActivities}</p>
                      <p className="text-[10px] font-semibold text-muted-foreground">verified</p>
                    </div>
                    <div className="rounded-lg bg-secondary/60 p-2">
                      <p className="text-lg font-extrabold tabular-nums">{fmt(v.treesPlanted)}</p>
                      <p className="text-[10px] font-semibold text-muted-foreground">trees</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 text-center">
              <Button variant="outline" className="rounded-full" onClick={() => navigate("impact")}>
                Full leaderboards <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* ============ GALLERY STRIP ============ */}
      <section className="section-pad bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="Gallery"
            title="Moments from community action"
            description="Approved photographs from verified activities. (Demo deployment — illustrations represent fictional records.)"
          />
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {(activities.flatMap((a) => (a.photos ?? []).map((p: any) => ({ p, a }))).length > 0
              ? activities.flatMap((a) => (a.photos ?? []).map((p: any) => ({ p, a }))).slice(0, 6)
              : []
            ).map(({ p, a }, i) => (
              <button key={i} className="group relative aspect-square overflow-hidden rounded-xl border" onClick={() => navigate("gallery")} aria-label={`Photo from ${a.title}`}>
                <img src={`/api/photos/${p.id}`} alt={p.caption ?? a.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" loading="lazy" />
              </button>
            ))}
            {activities.flatMap((a) => a.photos ?? []).length === 0 &&
              GALLERY_ILLUSTRATIVE.slice(0, 5).map((src, i) => (
                <button
                  key={`ill-${i}`}
                  className="group relative aspect-square overflow-hidden rounded-xl border"
                  onClick={() => navigate("gallery")}
                  aria-label="View environmental gallery"
                >
                  <Image src={src} alt="" fill className="object-cover transition duration-300 group-hover:scale-105" sizes="160px" aria-hidden="true" />
                </button>
              ))}
            <button className="flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed bg-secondary/40 text-primary transition hover:bg-secondary" onClick={() => navigate("gallery")}>
              <Camera className="h-6 w-6" />
              <span className="text-xs font-bold">View gallery</span>
            </button>
          </div>
        </div>
      </section>

      {/* ============ VISION & MISSION ============ */}
      <section className="section-pad bg-forest text-forest-foreground">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
            <Landmark className="h-8 w-8 text-[#D8B34A]" />
            <h2 className="mt-4 t-h1 text-white">Vision</h2>
            <p className="mt-3 leading-relaxed text-forest-foreground/80">{settings.visionText ?? "To transform Malakand Division into a cleaner, greener and climate-resilient region."}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
            <HeartHandshake className="h-8 w-8 text-[#D8B34A]" />
            <h2 className="mt-4 t-h1 text-white">Mission</h2>
            <p className="mt-3 leading-relaxed text-forest-foreground/80">{settings.missionText ?? "To mobilize universities, government departments, local administrations, communities, civil society and the private sector for practical action."}</p>
          </div>
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-[#D8B34A]/30 bg-[#D8B34A]/10 p-8 text-center">
              <p className="text-sm font-semibold uppercase tracking-widest text-[#D8B34A]">Institutional leadership</p>
              <p className="mt-3 text-lg font-bold text-white">{settings.commissionerLine ?? "Directions of the Commissioner Malakand"}</p>
              <p className="mt-1 text-sm text-forest-foreground/75">{settings.supervisionLine ?? ""}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button size="lg" className="btn-gold rounded-full px-8 text-[#063B2B]" onClick={() => navigate("register")}>
              {t("joinVolunteer")}
            </Button>
            <Button size="lg" variant="outline" className="rounded-full border-white/40 bg-transparent px-8 text-white hover:bg-white/10 hover:text-white" onClick={() => navigate("about")}>
              {t("aboutInitiative")}
            </Button>
          </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
