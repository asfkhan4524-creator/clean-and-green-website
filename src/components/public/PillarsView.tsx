"use client";

import { useEffect, useState } from "react";
import {
  Sprout, ShieldCheck, ArrowRight, MapPin, Info,
  Ruler, Sparkles, Recycle, Clock, Leaf, Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, ApiClientError } from "@/lib/client/api";
import { useAppStore } from "@/lib/client/store";
import { Spinner, EmptyState } from "@/components/shared/Primitives";
import { Icon3DImage, Icon3DImageTile, pillarAsset, assetForIconName } from "@/components/shared/Icon3DImage";
import { IMPACT_FIELD_LABELS } from "@/lib/constants";

interface CategoryItem {
  id: string;
  name: string;
  nameUr?: string | null;
  namePs?: string | null;
  icon?: string | null;
  color?: string | null;
  active?: boolean;
  measurementFields?: string[];
}

interface PillarItem {
  id: string;
  key: string;
  title: string;
  titleUr?: string | null;
  titlePs?: string | null;
  description?: string | null;
  icon?: string | null;
  color?: string | null;
  active?: boolean;
  categories?: CategoryItem[];
}

function pillarPhoto(key: string): string {
  if (key === "WATER_HARVESTING") return "/images/water/water-lake-cabin.jpg";
  if (key === "CARBON_ECOSYSTEM") return "/images/tree-plantation/tree-lone.jpg";
  return "/images/cleanliness/clean-bins-segregation.jpg";
}

function fieldIcon(key: string) {
  if (key === "treesPlanted" || key === "treesSurviving") return Leaf;
  if (key === "wasteCollectedKg") return Recycle;
  if (key === "wasteRecycledKg") return Recycle;
  if (key === "locationsCleaned") return MapPin;
  if (key === "areaCleanedSqm") return Ruler;
  if (key === "awarenessSessions") return Sparkles;
  if (key === "volunteerHours") return Clock;
  return Users;
}

export default function PillarsView() {
  const { navigate } = useAppStore();
  const [pillars, setPillars] = useState<PillarItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    api.get<{ pillars: PillarItem[] }>("/api/pillars")
      .then((d) => {
        if (!alive) return;
        setPillars(d.pillars ?? []);
      })
      .catch((e) => {
        if (alive) setError(e instanceof ApiClientError ? e.message : "Could not load pillars");
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const roadmapKeys = new Set(["WATER_HARVESTING", "CARBON_ECOSYSTEM"]);

  return (
    <div className="bg-background">
      {/* ============ HEADER ============ */}
      <section className="section-pad bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full border border-primary/20 bg-secondary px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              Environmental pillars
            </span>
            <h1 className="mt-3 t-h1 text-foreground">
              Three pillars, one mission
            </h1>
            <p className="mt-3 text-muted-foreground">
              The platform organizes environmental work into managed pillars. Each pillar carries activity
              categories with defined measurements, so every verified record is comparable across the Division.
            </p>
          </div>

          {/* Roadmap note */}
          <div className="mx-auto mt-8 flex max-w-3xl items-start gap-3 rounded-2xl border border-[#D8B34A]/40 bg-[#D8B34A]/10 p-4 sm:p-5">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#B98A1F]" />
            <p className="text-sm leading-relaxed text-foreground/90">
              <span className="font-bold">Pillar roadmap</span> — Water Harvesting and Carbon/Forest pillars are
              being activated progressively; their categories are already supported by the platform, so early
              records can be captured as soon as activities begin on the ground.
            </p>
          </div>
        </div>
      </section>

      {/* ============ PILLARS ============ */}
      <section className="section-pad bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {loading ? (
            <Spinner />
          ) : error ? (
            <EmptyState icon={ShieldCheck} title="Could not load pillars" hint={error} />
          ) : pillars.length === 0 ? (
            <EmptyState
              icon={Sprout}
              title="No pillars configured yet"
              hint="Platform administrators can define pillars and activity categories from the administration panel."
            />
          ) : (
            <div className="space-y-10">
              {pillars.map((p) => {
                const categories = (p.categories ?? []).filter((c) => c.active !== false);
                return (
                  <article key={p.id} className="overflow-hidden rounded-2xl border bg-card shadow-[0_14px_34px_-22px_rgba(6,59,43,0.5)]">
                    {/* Photo banner */}
                    <div className="relative h-36 overflow-hidden sm:h-44">
                      <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url(${pillarPhoto(p.key)})` }}
                        role="img"
                        aria-label={`${p.title} pillar photograph`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-[#063B2B]/85 via-[#063B2B]/45 to-transparent" />
                      <div className="absolute inset-y-0 start-0 flex max-w-lg flex-col justify-center gap-2 p-5 sm:p-8">
                        <div className="flex items-center gap-3">
                          <Icon3DImageTile
                            name={pillarAsset(p.key)}
                            size={56}
                            pad={9}
                            variant="light"
                            className="rounded-[18px]"
                          />
                          <div>
                            <h2 className="t-h3 text-white">{p.title}</h2>
                            {(p.titleUr || p.titlePs) && (
                              <p className="mt-0.5 text-xs text-white/70">
                                {[p.titleUr, p.titlePs].filter(Boolean).join("  •  ")}
                              </p>
                            )}
                          </div>
                        </div>
                        <p className="line-clamp-2 text-sm leading-relaxed text-white/85">{p.description}</p>
                      </div>
                      {roadmapKeys.has(p.key) && (
                        <span className="absolute end-4 top-4 rounded-full border border-[#D8B34A]/50 bg-[#D8B34A]/90 px-3 py-1 text-[11px] font-bold text-[#063B2B] shadow">
                          Rolling out
                        </span>
                      )}
                    </div>
                    <div className="p-5 sm:p-8">

                      {/* Categories */}
                      {categories.length > 0 ? (
                        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                          {categories.map((c) => {
                            const fields = c.measurementFields ?? [];
                            const asset = assetForIconName(c.icon);
                            return (
                              <div key={c.id} className="rounded-xl border bg-background/60 p-4">
                                <div className="flex items-center gap-3">
                                  {asset ? (
                                    <Icon3DImage name={asset} size={40} />
                                  ) : (
                                    <span
                                      className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                                      style={{ background: c.color ?? "#087F5B" }}
                                      aria-hidden="true"
                                    />
                                  )}
                                  <h3 className="font-bold text-foreground">{c.name}</h3>
                                </div>
                                {(c.nameUr || c.namePs) && (
                                  <p className="mt-1 pl-[46px] text-[11px] text-muted-foreground">
                                    {[c.nameUr, c.namePs].filter(Boolean).join("  •  ")}
                                  </p>
                                )}
                                {fields.length > 0 && (
                                  <div className="mt-3 flex flex-wrap gap-1.5">
                                    {fields.map((f) => {
                                      const FIcon = fieldIcon(f);
                                      return (
                                        <span
                                          key={f}
                                          className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold text-primary"
                                        >
                                          <FIcon className="h-3 w-3" />
                                          {IMPACT_FIELD_LABELS[f] ?? f}
                                        </span>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="mt-6 text-sm text-muted-foreground">
                          No activity categories have been published for this pillar yet.
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ============ CTA ============ */}
      <section className="section-pad bg-forest text-forest-foreground">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/10">
            <Sprout className="h-6 w-6 text-[#D8B34A]" />
          </div>
          <h2 className="mt-4 t-h1 text-white">
            Record your work under a pillar
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-forest-foreground/80">
            Register as a volunteer to submit activities in any supported category — your records will be verified
            by a local coordinator and counted in the Division&apos;s official environmental statistics.
          </p>
          <div className="mt-7">
            <Button size="lg" className="btn-gold rounded-full px-8 text-[#063B2B]" onClick={() => navigate("register")}>
              Join as a Volunteer <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
