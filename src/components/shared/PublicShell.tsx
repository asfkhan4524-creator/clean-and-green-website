"use client";

import { useState } from "react";
import {
  Menu, X, Leaf, Languages, Home, Landmark, Layers, ListChecks, MapPinned,
  Megaphone, BarChart3, Images, Mail, ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/client/store";
import { useT, LANG_LABELS } from "@/lib/client/i18n";
import { cn } from "@/lib/utils";
import { BrandMark } from "@/components/shared/BrandMark";
import type { Lang } from "@/lib/client/store";

const NAV = [
  { key: "home", label: "home", icon: Home },
  { key: "about", label: "about", icon: Landmark },
  { key: "pillars", label: "pillars", icon: Layers },
  { key: "activities", label: "activities", icon: ListChecks },
  { key: "map", label: "map", icon: MapPinned },
  { key: "campaigns", label: "campaigns", icon: Megaphone },
  { key: "impact", label: "impact", icon: BarChart3 },
  { key: "gallery", label: "gallery", icon: Images },
  { key: "contact", label: "contact", icon: Mail },
];

/* Shared premium styles — active pill: rich emerald→forest gradient with white text,
   soft elevation and an inset top highlight for refined depth. */
const PILL_ACTIVE =
  "bg-gradient-to-b from-[#0B7A56] to-[#07513A] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-1px_2px_rgba(0,0,0,0.16),0_4px_12px_-3px_rgba(6,59,43,0.45)]";
const PILL_IDLE =
  "text-foreground/70 hover:bg-emerald-brand/8 hover:text-primary hover:shadow-[0_3px_9px_-2px_rgba(8,127,91,0.3)] hover:-translate-y-px active:translate-y-0 active:scale-[0.97] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-none motion-reduce:active:scale-100";
const FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand/55 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function PublicShell({ children }: { children: React.ReactNode }) {
  const { user, view, navigate, settings } = useAppStore();
  const { t, lang, setLang } = useT();
  const [mobileOpen, setMobileOpen] = useState(false);

  function go(key: string) {
    setMobileOpen(false);
    navigate(key);
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Announcement bar */}
      <div className="bg-forest text-forest-foreground">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-1.5 text-center text-[11px] font-medium sm:text-xs">
          <Leaf className="h-3.5 w-3.5 text-[#D8B34A]" />
          <span className="truncate font-latin-keep">{settings.tagline ?? "Together for a Cleaner, Greener and Climate-Resilient Malakand"}</span>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:gap-4 sm:px-6 lg:px-8 xl:px-6 min-[1700px]:max-w-[1720px]">
          <button onClick={() => go("home")} className="group flex items-center gap-2.5 md:shrink-0" aria-label="Clean & Green Malakand home">
            <span className="icon3d flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px]" style={{ background: "linear-gradient(135deg, #12A878 0%, #063B2B 100%)", border: "1px solid rgba(255,255,255,0.3)" }}>
              <BrandMark className="h-7 w-7" />
            </span>
            <div className="min-w-0 text-left">
              <p className="font-display font-latin-keep text-[14px] font-bold leading-tight tracking-[-0.02em] text-primary sm:text-[15px] md:whitespace-nowrap"><span className="sm:whitespace-nowrap">Clean &amp; Green</span> Malakand</p>
              <p className="font-latin-keep hidden whitespace-nowrap text-[9px] font-bold uppercase tracking-[0.14em] text-muted-foreground min-[1700px]:block">Environmental Action Platform</p>
            </div>
          </button>

          {/* Floating navigation capsule */}
          <nav className="hidden min-w-0 xl:block" aria-label="Main navigation">
            <div className="w-max max-w-full flex items-center gap-[2px] rounded-full border border-emerald-brand/10 bg-gradient-to-b from-white to-[#F3F9F5] p-1 shadow-[0_2px_3px_-2px_rgba(6,59,43,0.08),0_12px_28px_-14px_rgba(6,59,43,0.25),inset_0_1px_0_rgba(255,255,255,0.9)] min-[1700px]:gap-1.5 min-[1700px]:p-[5px]">
              {NAV.map((n) => {
                const active = view === n.key;
                const Icon = n.icon;
                return (
                  <button
                    key={n.key}
                    onClick={() => go(n.key)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group/nav flex items-center gap-1.5 whitespace-nowrap rounded-full px-1.5 py-1.5 font-display text-[13px] font-semibold tracking-[-0.01em] transition-all duration-200 ease-out min-[1700px]:gap-2 min-[1700px]:px-3.5",
                      FOCUS_RING,
                      active ? PILL_ACTIVE : PILL_IDLE
                    )}
                  >
                    <Icon
                      className={cn(
                        "hidden h-3.5 w-3.5 shrink-0 transition-transform duration-200 min-[1700px]:block motion-reduce:transition-none",
                        active ? "text-white/95" : "text-emerald-brand/65 group-hover/nav:-translate-y-px group-hover/nav:text-emerald-brand motion-reduce:group-hover/nav:translate-y-0"
                      )}
                      aria-hidden
                    />
                    {t(n.label)}
                  </button>
                );
              })}
            </div>
          </nav>

          <div className="flex items-center gap-2">
            {/* Language selector */}
            <div className="relative hidden sm:block">
              <select
                aria-label={t("language")}
                value={lang}
                onChange={(e) => setLang(e.target.value as Lang)}
                className="h-9 cursor-pointer appearance-none rounded-full border border-input bg-card py-0 pl-3 pr-8 text-xs font-semibold text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_2px_4px_-1px_rgba(6,59,43,0.15)] outline-none transition focus:ring-2 focus:ring-ring"
              >
                {Object.entries(LANG_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>{label}</option>
                ))}
              </select>
              <Languages className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            </div>

            {user ? (
              <Button onClick={() => go(user.role === "VOLUNTEER" ? "dashboard" : "admin-dashboard")} className="btn-premium rounded-full">
                {t("dashboard")} <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <>
                <Button variant="ghost" onClick={() => go("login")} className="hidden rounded-full md:inline-flex">
                  {t("login")}
                </Button>
                <Button onClick={() => go("register")} className="btn-premium rounded-full px-3 sm:px-4">
                  {t("joinVolunteer")}
                </Button>
              </>
            )}

            <button
              className="icon3d-nav-light icon3d flex h-11 w-11 items-center justify-center rounded-full xl:hidden"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-panel"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation panel — smooth grid-rows collapse, floating card */}
        <div
          id="mobile-nav-panel"
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-300 ease-out xl:hidden motion-reduce:transition-none",
            mobileOpen ? "grid-rows-[1fr] opacity-100" : "pointer-events-none grid-rows-[0fr] opacity-0"
          )}
        >
          <nav className="overflow-hidden" aria-label="Mobile navigation" aria-hidden={!mobileOpen} inert={!mobileOpen}>
            <div className="mx-3 mb-3 mt-2 rounded-[20px] border border-emerald-brand/12 bg-card/95 p-2 shadow-[0_16px_40px_-16px_rgba(6,59,43,0.3)] backdrop-blur-md">
              <div className="grid gap-1">
                {NAV.map((n) => {
                  const active = view === n.key;
                  const Icon = n.icon;
                  return (
                    <button
                      key={n.key}
                      onClick={() => go(n.key)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-left font-display text-[14px] font-semibold tracking-[-0.006em] transition-all duration-200 motion-reduce:transition-none",
                        FOCUS_RING,
                        active
                          ? PILL_ACTIVE
                          : "text-foreground/75 hover:bg-emerald-brand/8 hover:text-primary active:scale-[0.98] motion-reduce:active:scale-100"
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] transition-colors duration-200",
                          active ? "bg-white/15 text-white" : "bg-emerald-brand/8 text-emerald-brand"
                        )}
                        aria-hidden
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 truncate">{t(n.label)}</span>
                      {active && <span className="ms-auto h-1.5 w-1.5 shrink-0 rounded-full bg-white/80" aria-hidden />}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-2 px-1 pb-1 pt-3 mt-2 border-t border-border/70">
                <select
                  aria-label={t("language")}
                  value={lang}
                  onChange={(e) => setLang(e.target.value as Lang)}
                  className="h-11 min-w-0 flex-1 cursor-pointer appearance-none rounded-full border border-input bg-card px-3 text-xs font-semibold text-foreground outline-none transition focus:ring-2 focus:ring-ring"
                >
                  {Object.entries(LANG_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>{label}</option>
                  ))}
                </select>
                {user ? (
                  <Button variant="outline" onClick={() => go(user.role === "VOLUNTEER" ? "dashboard" : "admin-dashboard")} className="h-11 shrink-0 rounded-full px-4 text-xs font-semibold">
                    {t("dashboard")}
                  </Button>
                ) : (
                  <Button variant="outline" onClick={() => go("login")} className="h-11 shrink-0 rounded-full px-4 text-xs font-semibold">
                    {t("login")}
                  </Button>
                )}
              </div>
            </div>
          </nav>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1">{children}</main>

      {/* Footer — sticks to bottom via flex column + flex-1 main */}
      <footer className="mt-auto border-t bg-forest text-forest-foreground">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:px-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="icon3d flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px]" style={{ background: "linear-gradient(135deg, #12A878 0%, #063B2B 100%)", border: "1px solid rgba(255,255,255,0.25)" }}>
                <BrandMark className="h-7 w-7" />
              </span>
              <p className="font-display font-latin-keep text-base font-bold tracking-[-0.01em]">Clean & Green Malakand</p>
            </div>
            <p className="font-latin-keep mt-3.5 max-w-md text-[13.5px] leading-relaxed text-forest-foreground/75">
              {settings.tagline ?? "Together for a Cleaner, Greener and Climate-Resilient Malakand"}
            </p>
            <div className="mt-4 space-y-1 text-xs text-forest-foreground/70">
              <p>{settings.commissionerLine ?? "Directions of the Commissioner Malakand"}</p>
              <p>{settings.supervisionLine ?? "Under designated supervision"}</p>
            </div>
          </div>
          <div>
            <p className="t-eyebrow text-[11px] text-[#D8B34A]">Platform</p>
            <ul className="mt-4 space-y-2 text-sm">
              {[["about", t("about")], ["pillars", t("pillars")], ["activities", t("activities")], ["impact", t("impact")]].map(([k, label]) => (
                <li key={k}>
                  <button onClick={() => go(k)} className="text-forest-foreground/75 transition hover:text-[#D8B34A]">{label}</button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="t-eyebrow text-[11px] text-[#D8B34A]">{t("contact")}</p>
            <ul className="mt-4 space-y-2 text-sm text-forest-foreground/75">
              <li>{settings.contactEmail ?? "—"}</li>
              <li>{settings.contactPhone ?? "—"}</li>
              <li className="leading-snug">{settings.contactAddress ?? ""}</li>
              <li>
                <button onClick={() => go("register")} className="font-semibold text-[#D8B34A] hover:underline">{t("joinVolunteer")} →</button>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-[11px] leading-relaxed text-forest-foreground/60">
          <p className="font-latin-keep">© {new Date().getFullYear()} Clean & Green Malakand — Environmental Activity Management Platform.</p>
          <p className="font-latin-keep mt-1">{settings.footerNote ?? ""} Photography: Unsplash contributors.</p>
        </div>
      </footer>
    </div>
  );
}
