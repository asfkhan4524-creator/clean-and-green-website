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
import { NavIcon3D } from "@/components/shared/Icon3D";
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
          <span className="truncate">{settings.tagline ?? "Together for a Cleaner, Greener and Climate-Resilient Malakand"}</span>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:gap-4 sm:px-6 lg:px-8 min-[1700px]:max-w-[1720px]">
          <button onClick={() => go("home")} className="group flex items-center gap-2.5 md:shrink-0" aria-label="Green & Clean Malakand home">
            <span className="icon3d flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px]" style={{ background: "linear-gradient(135deg, #12A878 0%, #063B2B 100%)", border: "1px solid rgba(255,255,255,0.3)" }}>
              <BrandMark className="h-7 w-7" />
            </span>
            <div className="min-w-0 text-left">
              <p className="font-display text-[14px] font-bold leading-tight tracking-[-0.02em] text-primary sm:text-[15px] md:whitespace-nowrap"><span className="sm:whitespace-nowrap">Green &amp; Clean</span> Malakand</p>
              <p className="hidden whitespace-nowrap text-[9px] font-bold uppercase tracking-[0.14em] text-muted-foreground min-[1700px]:block">Environmental Action Platform</p>
            </div>
          </button>

          <nav className="hidden min-w-0 items-center gap-0 xl:flex" aria-label="Main navigation">
            {NAV.map((n) => {
              const active = view === n.key;
              return (
                <button
                  key={n.key}
                  onClick={() => go(n.key)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group/nav flex items-center gap-2 whitespace-nowrap rounded-full py-1 ps-1 pe-2.5 text-[13px] font-semibold tracking-[-0.006em] transition-all duration-200",
                    active
                      ? "bg-emerald-brand/10 text-primary ring-1 ring-emerald-brand/30"
                      : "text-foreground/70 hover:bg-muted hover:text-primary"
                  )}
                >
                  <NavIcon3D icon={n.icon} active={active} className={cn(!active && "icon3d-nav-light", "hidden min-[1700px]:inline-flex group-hover/nav:-translate-y-0.5")} />
                  {t(n.label)}
                </button>
              );
            })}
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

            <button className="icon3d-nav-light icon3d rounded-lg p-2 xl:hidden" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu" aria-expanded={mobileOpen}>
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav className="animate-rise border-t bg-background px-4 pb-4 xl:hidden" aria-label="Mobile navigation">
            <div className="grid gap-1.5 pt-3">
              {NAV.map((n) => {
                const active = view === n.key;
                return (
                  <button
                    key={n.key}
                    onClick={() => go(n.key)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13.5px] font-semibold tracking-[-0.006em] transition-all",
                      active
                        ? "bg-emerald-brand/10 text-primary ring-1 ring-emerald-brand/30"
                        : "text-foreground/75 hover:bg-muted active:scale-[0.98]"
                    )}
                  >
                    <NavIcon3D icon={n.icon} active={active} className={cn(!active && "icon3d-nav-light")} />
                    {t(n.label)}
                  </button>
                );
              })}
              <div className="mt-2 flex items-center gap-2 border-t pt-3">
                <select
                  aria-label={t("language")}
                  value={lang}
                  onChange={(e) => setLang(e.target.value as Lang)}
                  className="h-9 flex-1 rounded-full border border-input bg-card px-3 text-xs font-semibold"
                >
                  {Object.entries(LANG_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>{label}</option>
                  ))}
                </select>
              </div>
            </div>
          </nav>
        )}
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
              <p className="font-display text-base font-bold tracking-[-0.01em]">Green & Clean Malakand</p>
            </div>
            <p className="mt-3.5 max-w-md text-[13.5px] leading-relaxed text-forest-foreground/75">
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
          <p>© {new Date().getFullYear()} Green & Clean Malakand — Environmental Activity Management Platform.</p>
          <p className="mt-1">{settings.footerNote ?? ""} Photography: Unsplash contributors.</p>
        </div>
      </footer>
    </div>
  );
}
