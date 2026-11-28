"use client";

import { useState } from "react";
import {
  LayoutDashboard, PlusCircle, ListChecks, Megaphone, Bell, Award, UserCog, ClipboardCheck,
  Users, Sprout, MapPinned, Tags, BarChart3, Settings, ScrollText, Bot, LogOut, Menu, X, Leaf, Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAppStore } from "@/lib/client/store";
import { useT, LANG_LABELS } from "@/lib/client/i18n";
import { ROLE_LABELS } from "@/lib/constants";
import { api } from "@/lib/client/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { NavIcon3D } from "@/components/shared/Icon3D";
import { BrandMark } from "@/components/shared/BrandMark";
import type { Lang } from "@/lib/client/store";

interface NavItem {
  key: string;
  label: string;
  icon: React.ElementType;
  badge?: boolean;
}

interface NavGroup {
  title?: string;
  items: NavItem[];
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, view, navigate, setUser, unread, settings } = useAppStore();
  const { t, lang, setLang } = useT();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return null;

  const isStaff = user.role !== "VOLUNTEER";

  const volunteerNav: NavGroup[] = [
    {
      title: "Overview",
      items: [
        { key: "dashboard", label: "dashboard", icon: LayoutDashboard },
        { key: "achievements", label: "achievements", icon: Award },
      ],
    },
    {
      title: "Field work",
      items: [
        { key: "submit-activity", label: "submitActivity", icon: PlusCircle },
        { key: "my-activities", label: "myActivities", icon: ListChecks },
        { key: "my-campaigns", label: "campaigns", icon: Megaphone },
      ],
    },
    {
      title: "Account",
      items: [
        { key: "notifications", label: "notifications", icon: Bell, badge: true },
        { key: "profile", label: "profile", icon: UserCog },
      ],
    },
  ];

  const staffNav: NavGroup[] = [
    {
      title: "Overview",
      items: [
        { key: "admin-dashboard", label: "dashboard", icon: LayoutDashboard },
        { key: "verification", label: "verification", icon: ClipboardCheck, badge: true },
        { key: "map-monitor", label: "mapMonitor", icon: MapPinned },
        { key: "reports", label: "reports", icon: BarChart3 },
      ],
    },
    {
      title: "Programmes",
      items: [
        { key: "volunteers", label: "volunteers", icon: Sprout },
        { key: "campaigns-admin", label: "campaignsAdmin", icon: Megaphone },
        { key: "submit-activity", label: "submitActivity", icon: PlusCircle },
        { key: "my-activities", label: "myActivities", icon: ListChecks },
      ],
    },
  ];

  const adminNav: NavGroup = {
    title: "Administration",
    items: [
      { key: "users", label: "users", icon: Users },
      { key: "geography", label: "geography", icon: MapPinned },
      { key: "categories", label: "categories", icon: Tags },
      { key: "settings", label: "settings", icon: Settings },
      { key: "ai-config", label: "aiConfig", icon: Bot },
      { key: "audit-logs", label: "auditLogs", icon: ScrollText },
    ],
  };

  const groups: NavGroup[] = isStaff
    ? (user.role === "SUPER_ADMIN" || user.role === "DISTRICT_ADMIN"
        ? [...staffNav.slice(0, 1), staffNav[1], adminNav]
        : staffNav)
    : volunteerNav;

  function go(key: string) {
    setMobileOpen(false);
    navigate(key);
  }

  async function logout() {
    try {
      await api.post("/api/auth/logout");
      setUser(null);
      navigate("home");
      toast.success("Signed out");
    } catch {
      toast.error("Could not sign out");
    }
  }

  const isActive = (key: string) =>
    view === key || (key === "admin-dashboard" && view === "dashboard");

  const SidebarContent = (
    <>
      <div className="flex items-center gap-2.5 px-4 py-5">
        <span className="icon3d flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px]" style={{ background: "linear-gradient(135deg, #12A878 0%, #063B2B 100%)", border: "1px solid rgba(255,255,255,0.2)" }}>
          <BrandMark className="h-7 w-7" />
        </span>
        <div>
          <p className="font-display font-latin-keep text-[13.5px] font-bold leading-tight tracking-[-0.01em] text-white">Green & Clean</p>
          <p className="font-display font-latin-keep text-[13.5px] font-bold leading-tight tracking-[-0.01em] text-[#D8B34A]">Malakand</p>
        </div>
      </div>
      <div className="mx-3 mb-3 rounded-xl border border-white/10 bg-white/5 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
        <div className="flex items-center gap-2.5">
          <Avatar className="h-9 w-9 border border-white/20">
            {user.hasAvatar && <AvatarImage src={`/api/avatar/${user.id}`} alt={user.fullName} />}
            <AvatarFallback className="bg-[#0A4A36] text-xs font-bold text-white">
              {user.fullName.split(" ").map((p) => p[0]).slice(0, 2).join("")}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate font-display text-[15px] font-bold text-white">{user.fullName}</p>
            <p className="truncate text-[10px] font-medium text-white/60">{ROLE_LABELS[user.role]}{user.volunteerCode ? ` • ${user.volunteerCode}` : ""}</p>
          </div>
        </div>
      </div>
      <nav className="custom-scrollbar flex-1 space-y-4 overflow-y-auto px-3 pb-4" aria-label="Application navigation">
        {groups.map((g, gi) => (
          <div key={gi}>
            {g.title && (
              <p className="mb-1.5 px-2 text-[10px] font-bold uppercase tracking-[0.14em] text-white/35">{g.title}</p>
            )}
            <div className="space-y-1">
              {g.items.map((n) => {
                const active = isActive(n.key);
                return (
                  <button
                    key={n.key}
                    onClick={() => go(n.key)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-[13px] font-semibold transition-all duration-200",
                      active
                        ? "bg-[#D8B34A] text-[#063B2B] shadow-[inset_0_1.5px_0_rgba(255,255,255,0.45),0_4px_10px_-3px_rgba(216,179,74,0.45)]"
                        : "text-white/75 hover:bg-white/10 hover:text-white active:scale-[0.98]"
                    )}
                  >
                    <NavIcon3D icon={n.icon} active={active} className="group-hover:-translate-y-0.5" />
                    <span className="flex-1">{t(n.label)}</span>
                    {n.badge && n.key === "notifications" && unread > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-[0_2px_5px_rgba(179,38,30,0.5)]">{unread}</span>
                    )}
                    {n.badge && n.key === "verification" && unread > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-[0_2px_5px_rgba(179,38,30,0.5)]">{unread}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        {!isStaff && (
          <div>
            <div className="my-1 border-t border-white/10" />
            <button onClick={() => { navigate("home"); }} className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-[13px] font-semibold text-white/75 transition hover:bg-white/10 hover:text-white">
              <NavIcon3D icon={Globe} className="group-hover:-translate-y-0.5" /> Public website
            </button>
          </div>
        )}
      </nav>
      <div className="border-t border-white/10 p-3">
        <button onClick={logout} className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-[13px] font-semibold text-white/75 transition hover:bg-red-500/15 hover:text-red-300">
          <NavIcon3D icon={LogOut} className="group-hover:-translate-y-0.5" /> {t("logout")}
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 z-30 hidden w-64 flex-col bg-forest lg:flex">
        {SidebarContent}
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="animate-rise absolute inset-y-0 start-0 flex w-72 flex-col bg-forest shadow-2xl">
            <button className="icon3d-nav icon3d absolute end-3 top-4 rounded-lg p-1.5" onClick={() => setMobileOpen(false)} aria-label="Close menu">
              <X className="h-4 w-4" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main column */}
      <div className="flex min-h-screen w-full flex-col lg:ms-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b bg-background/85 px-4 backdrop-blur-lg sm:px-6">
          <div className="flex items-center gap-2">
            <button className="icon3d-nav-light icon3d rounded-lg p-2 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
              <Menu className="h-4 w-4" />
            </button>
            <div className="hidden font-display text-[15px] font-bold tracking-[-0.015em] text-primary sm:block">
              {t(isStaff ? (staffNav.flatMap((g) => g.items).find((n) => n.key === view)?.label ?? adminNav.items.find((n) => n.key === view)?.label ?? "dashboard") : (volunteerNav.flatMap((g) => g.items).find((n) => n.key === view)?.label ?? "dashboard"))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <select
              aria-label={t("language")}
              value={lang}
              onChange={(e) => setLang(e.target.value as Lang)}
              className="h-8 cursor-pointer appearance-none rounded-full border border-input bg-card px-3 text-xs font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] outline-none transition focus:ring-2 focus:ring-ring"
            >
              {Object.entries(LANG_LABELS).map(([k, label]) => (
                <option key={k} value={k}>{label}</option>
              ))}
            </select>
            <button onClick={() => go("notifications")} className="icon3d-nav-light icon3d rounded-full p-2 transition-transform hover:-translate-y-0.5" aria-label={t("notifications")}>
              <Bell className="h-4 w-4" />
              {unread > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-[0_2px_5px_rgba(179,38,30,0.5)]">
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </button>
            {!isStaff && (
              <Button size="sm" className="btn-premium hidden rounded-full sm:inline-flex" onClick={() => go("submit-activity")}>
                <PlusCircle className="h-4 w-4" /> {t("submitActivity")}
              </Button>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1400px]">{children}</div>
        </main>

        <footer className="font-latin-keep mt-auto border-t px-4 py-3 text-center text-[11px] leading-relaxed text-muted-foreground">
          {settings.footerNote ?? "Green & Clean Malakand"} • {settings.tagline}
        </footer>
      </div>
    </div>
  );
}
