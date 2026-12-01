"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Leaf, Recycle, Users, ShieldCheck, Compass,
  HandHeart, BarChart3, HeartHandshake, Landmark, ArrowRight, Target, Eye,
  ClipboardCheck, Globe2, Infinity as InfinityIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, ApiClientError } from "@/lib/client/api";
import { useAppStore } from "@/lib/client/store";
import { SectionTitle, Spinner } from "@/components/shared/Primitives";
import { Icon3D } from "@/components/shared/Icon3D";
import { Icon3DImage, Icon3DImageTile, pillarAsset } from "@/components/shared/Icon3DImage";

interface PillarItem {
  id: string;
  key: string;
  title: string;
  titleUr?: string | null;
  titlePs?: string | null;
  description?: string | null;
  color?: string | null;
  active?: boolean;
  categories?: { id: string }[];
}

const PRINCIPLES = [
  {
    icon: Users, theme: "emerald",
    title: "Community ownership",
    text: "Volunteers, students, teachers and local institutions lead every activity — the initiative belongs to the communities of Malakand, not to any single office.",
  },
  {
    icon: ClipboardCheck, theme: "river",
    title: "Verified transparency",
    text: "No claim counts until a local coordinator verifies the photographs, location and measurements. Public statistics are built exclusively from verified records.",
  },
  {
    icon: Leaf, theme: "leaf",
    title: "Nature-based solutions",
    text: "Plantation, water harvesting, cleanliness and recycling prioritize practical, nature-positive interventions that restore the local environment.",
  },
  {
    icon: BarChart3, theme: "sky",
    title: "Data-driven governance",
    text: "Dashboards, maps and reports turn field work into evidence administrators can act on — planning is guided by measured outcomes, not impressions.",
  },
  {
    icon: HandHeart, theme: "gold",
    title: "Inclusivity",
    text: "The platform is open to every citizen — women, students, elders, persons with disabilities and organizations — across all districts of the Division.",
  },
  {
    icon: InfinityIcon, theme: "forest",
    title: "Sustainability",
    text: "Beyond one-off drives, follow-up tracking of surviving trees, recycled waste and repeated localities builds lasting environmental habits.",
  },
];

const STORY_IMAGES = [
  { src: "/images/nature/nature-mountain-mist.jpg", alt: "Mist over green mountain terrain (illustrative)" },
  { src: "/images/tree-plantation/tree-nursery.jpg", alt: "Young seedlings growing in a plantation nursery" },
  { src: "/images/cleanliness/clean-volunteers-cleanup.jpg", alt: "Volunteers collecting litter during a community cleanup" },
  { src: "/images/water/water-forest-shore.jpg", alt: "Forest meeting clean water — conservation imagery" },
  { src: "/images/nature/nature-sunlit-path.jpg", alt: "Sunlit path through a green forest" },
  { src: "/images/tree-plantation/tree-young-growth.jpg", alt: "Young plants growing in fertile soil" },
];

export default function AboutView() {
  const { navigate, settings } = useAppStore();
  const [pillars, setPillars] = useState<PillarItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    api.get<{ pillars: PillarItem[] }>("/api/pillars")
      .then((d) => {
        if (!alive) return;
        setPillars((d.pillars ?? []).filter((p) => p.active !== false));
      })
      .catch((e) => {
        if (alive) {
          setError(e instanceof ApiClientError ? e.message : "Could not load pillars");
        }
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div>
      {/* ============ HERO BANNER ============ */}
      <section className="relative flex min-h-[46vh] items-center overflow-hidden">
        <Image
          src="/images/nature/nature-forest-path.jpg"
          alt="A quiet path through a green forest in Malakand"
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 hero-overlay" />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-white backdrop-blur">
              <Leaf className="h-3.5 w-3.5 text-[#D8B34A]" />
              Malakand Division • Khyber Pakhtunkhwa
            </span>
            <h1 className="mt-5 t-h1 text-white">
              About Clean &amp; Green Malakand
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
              {settings.tagline ?? "Together for a Cleaner, Greener and Climate-Resilient Malakand"} — a Division-wide movement that records, verifies and measures community environmental action.
            </p>
          </div>
        </div>
      </section>

      {/* ============ THE INITIATIVE ============ */}
      <section className="section-pad bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-primary">The initiative</span>
              <h2 className="mt-2 t-h1 text-foreground">
                A Division mobilizing for its own environment
              </h2>
              <div className="mt-5 space-y-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                <p>
                  Clean &amp; Green Malakand is a community-driven environmental platform covering the districts of
                  Malakand Division. It brings universities, government departments, local administrations, civil
                  society and ordinary citizens onto a single register of practical action — cleanliness drives,
                  waste management, tree plantation and climate resilience work.
                </p>
                <p>
                  A volunteer completes environmental work in their village or town and records it with photographs,
                  GPS location and measurements. A local coordinator reviews the evidence and verifies the record.
                  Once verified, the activity flows into public statistics, interactive maps and official reports —
                  so the Division can see, honestly and transparently, what its communities are achieving.
                </p>
                <p>
                  The platform is managed under the supervision of the Commissioner&apos;s Office Malakand and grows
                  pillar by pillar, with new environmental categories activated as the movement expands.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-6 text-sm">
                <div className="flex items-center gap-2 font-semibold text-foreground">
                  <Compass className="h-4 w-4 text-primary" /> Community-led
                </div>
                <div className="flex items-center gap-2 font-semibold text-foreground">
                  <ShieldCheck className="h-4 w-4 text-primary" /> Coordinator-verified
                </div>
                <div className="flex items-center gap-2 font-semibold text-foreground">
                  <Globe2 className="h-4 w-4 text-primary" /> Division-wide
                </div>
              </div>
            </div>
            <div className="relative h-72 overflow-hidden rounded-2xl border shadow-sm sm:h-96 lg:h-full lg:min-h-[420px]">
              <Image
                src="/images/tree-plantation/tree-seedling-hands.jpg"
                alt="Hands planting a young tree in the soil"
                fill
                className="object-cover"
                sizes="(min-width: 1024px) 50vw, 100vw"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ============ VISION & MISSION ============ */}
      <section className="section-pad bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="Purpose"
            title="Vision and mission"
            description="The direction of the initiative, as maintained by the platform administration."
          />
          <div className="mx-auto mt-10 grid max-w-5xl gap-6 md:grid-cols-2">
            <div className="card-hover rounded-2xl border bg-card p-6 sm:p-8">
              <Icon3D icon={Eye} theme="emerald" size="md" />
              <h3 className="mt-4 t-h3 text-foreground">Vision</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">
                {settings.visionText ?? "To transform Malakand Division into a cleaner, greener and climate-resilient region."}
              </p>
            </div>
            <div className="card-hover rounded-2xl border bg-card p-6 sm:p-8">
              <Icon3D icon={Target} theme="gold" size="md" />
              <h3 className="mt-4 t-h3 text-foreground">Mission</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">
                {settings.missionText ?? "To mobilize universities, government departments, local administrations, communities, civil society and the private sector for practical environmental action."}
              </p>
            </div>
          </div>

          {/* Institutional leadership */}
          <div className="mx-auto mt-8 max-w-5xl">
            <div className="rounded-2xl border border-[#D8B34A]/40 bg-card p-6 text-center sm:p-8">
              <p className="text-xs font-bold uppercase tracking-widest text-[#B98A1F]">Institutional leadership</p>
              <div className="mx-auto mt-4 flex max-w-2xl flex-col items-center gap-2">
                <Landmark className="h-6 w-6 text-[#D8B34A]" />
                <p className="text-base font-bold text-foreground sm:text-lg">
                  {settings.commissionerLine ?? "Directions of the Commissioner Malakand"}
                </p>
                {settings.supervisionLine && (
                  <p className="text-sm text-muted-foreground">{settings.supervisionLine}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ WHAT WE DO (PILLARS) ============ */}
      <section className="section-pad bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="What we do"
            title="Environmental pillars of the platform"
            description="Each pillar organizes activity categories that volunteers record and coordinators verify."
          />
          {loading ? (
            <Spinner />
          ) : error ? (
            <p className="mt-8 text-center text-sm text-muted-foreground">{error}</p>
          ) : (
            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {pillars.map((p) => {
                return (
                  <div key={p.id} className="card-hover overflow-hidden rounded-2xl border bg-card">
                    <div className="relative h-32 overflow-hidden">
                      <Image
                        src={p.key === "WATER_HARVESTING" ? "/images/water/water-lake-sunset.jpg" : p.key === "CARBON_ECOSYSTEM" ? "/images/nature/nature-forest-road.jpg" : "/images/nature/nature-glen.jpg"}
                        alt={`${p.title} pillar`}
                        fill
                        className="object-cover"
                        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent" />
                      <div className="absolute bottom-3 left-4">
                        <Icon3DImageTile name={pillarAsset(p.key)} size={34} pad={6} variant="light" className="rounded-xl" />
                      </div>
                    </div>
                    <div className="p-6">
                      <h3 className="text-lg font-extrabold text-foreground">{p.title}</h3>
                      {(p.titleUr || p.titlePs) && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {[p.titleUr, p.titlePs].filter(Boolean).join("  •  ")}
                        </p>
                      )}
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
                      <p className="mt-4 text-xs font-semibold text-primary">
                        {p.categories?.length ?? 0} activity categories
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <div className="mt-6 text-center">
            <Button variant="outline" className="rounded-full" onClick={() => navigate("pillars")}>
              Explore all pillars <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* ============ GUIDING PRINCIPLES ============ */}
      <section className="section-pad bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="Guiding principles"
            title="How the initiative works, by design"
            description="Six commitments that shape every feature of the platform and every verified record."
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PRINCIPLES.map((pr, i) => (
              <div key={i} className="card-hover rounded-2xl border bg-card p-6">
                <Icon3D icon={pr.icon} theme={pr.theme as any} size="md" />
                <h3 className="mt-4 t-h3 text-foreground">{pr.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pr.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ PHOTO STRIP ============ */}
      <section className="section-pad bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="Our landscape"
            title="The Malakand we are protecting"
            description="From river valleys to high pastures — the natural heritage that motivates every recorded activity."
          />
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-3">
            {STORY_IMAGES.map((img, i) => (
              <div key={i} className="group relative h-44 overflow-hidden rounded-2xl border shadow-[0_10px_24px_-14px_rgba(6,59,43,0.5)] sm:h-56">
                <Image src={img.src} alt={img.alt} fill className="object-cover transition duration-300 group-hover:scale-105" sizes="(min-width: 1024px) 33vw, 50vw" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ CTA ============ */}
      <section className="section-pad bg-forest text-forest-foreground">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/10">
            <Recycle className="h-6 w-6 text-[#D8B34A]" />
          </div>
          <h2 className="mt-4 t-h1 text-white">
            Be part of the record
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-forest-foreground/80">
            Every verified activity strengthens the Division&apos;s environmental account. Join as a volunteer, or explore the progress communities have already made.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button size="lg" className="btn-gold rounded-full px-8 text-[#063B2B]" onClick={() => navigate("register")}>
              <HeartHandshake className="h-4.5 w-4.5" /> Join as a Volunteer
            </Button>
            <Button size="lg" variant="outline" className="rounded-full border-white/40 bg-transparent px-8 text-white hover:bg-white/10 hover:text-white" onClick={() => navigate("impact")}>
              Explore Our Progress <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
