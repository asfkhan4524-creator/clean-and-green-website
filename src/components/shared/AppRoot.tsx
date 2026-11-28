"use client";

import { useEffect } from "react";
import { useAppStore, currentHashView } from "@/lib/client/store";
import { api } from "@/lib/client/api";
import { dirFor } from "@/lib/client/i18n";
import { Spinner } from "@/components/shared/Primitives";
import { AIChat } from "@/components/shared/AIChat";
import { PublicShell } from "@/components/shared/PublicShell";
import { AppShell } from "@/components/shared/AppShell";

import { HomeView } from "@/components/public/HomeView";
import AboutView from "@/components/public/AboutView";
import PillarsView from "@/components/public/PillarsView";
import PublicActivitiesView from "@/components/public/PublicActivitiesView";
import PublicMapView from "@/components/public/PublicMapView";
import PublicCampaignsView from "@/components/public/PublicCampaignsView";
import ImpactView from "@/components/public/ImpactView";
import GalleryView from "@/components/public/GalleryView";
import ContactView from "@/components/public/ContactView";
import LoginView from "@/components/public/LoginView";
import RegisterView from "@/components/public/RegisterView";

import { VolunteerDashboard } from "@/components/app/VolunteerDashboard";
import { SubmitActivityView } from "@/components/app/SubmitActivityView";
import { MyActivitiesView } from "@/components/app/MyActivitiesView";
import { NotificationsView } from "@/components/app/NotificationsView";
import { AchievementsView } from "@/components/app/AchievementsView";
import { ProfileView } from "@/components/app/ProfileView";
import { MyCampaignsView } from "@/components/app/MyCampaignsView";

import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { VerificationView } from "@/components/admin/VerificationView";
import { UsersView } from "@/components/admin/UsersView";
import { VolunteersView } from "@/components/admin/VolunteersView";
import { GeographyView } from "@/components/admin/GeographyView";
import { CategoriesView } from "@/components/admin/CategoriesView";
import { CampaignsAdminView } from "@/components/admin/CampaignsAdminView";
import { ReportsView } from "@/components/admin/ReportsView";
import { MapMonitorView } from "@/components/admin/MapMonitorView";
import { SettingsView } from "@/components/admin/SettingsView";
import { AuditLogsView } from "@/components/admin/AuditLogsView";
import { AIConfigView } from "@/components/admin/AIConfigView";

const PUBLIC_VIEWS = ["home", "about", "pillars", "activities", "map", "campaigns", "impact", "gallery", "contact", "register", "login"];

const VOLUNTEER_VIEWS = ["dashboard", "submit-activity", "my-activities", "my-campaigns", "notifications", "achievements", "profile"];

const ADMIN_VIEWS = [
  "admin-dashboard", "verification", "users", "volunteers", "geography", "categories",
  "campaigns-admin", "reports", "map-monitor", "settings", "ai-config", "audit-logs",
];

function PublicViewRenderer({ view }: { view: string }) {
  switch (view) {
    case "about": return <AboutView />;
    case "pillars": return <PillarsView />;
    case "activities": return <PublicActivitiesView />;
    case "map": return <PublicMapView />;
    case "campaigns": return <PublicCampaignsView />;
    case "impact": return <ImpactView />;
    case "gallery": return <GalleryView />;
    case "contact": return <ContactView />;
    case "register": return <RegisterView />;
    case "login": return <LoginView />;
    default: return <HomeView />;
  }
}

function AppViewRenderer({ view, role }: { view: string; role: string }) {
  if (ADMIN_VIEWS.includes(view) && (role === "SUPER_ADMIN" || role === "DISTRICT_ADMIN" || role === "COORDINATOR")) {
    switch (view) {
      case "admin-dashboard": return <AdminDashboard />;
      case "verification": return <VerificationView />;
      case "users": return <UsersView />;
      case "volunteers": return <VolunteersView />;
      case "geography": return <GeographyView />;
      case "categories": return <CategoriesView />;
      case "campaigns-admin": return <CampaignsAdminView />;
      case "reports": return <ReportsView />;
      case "map-monitor": return <MapMonitorView />;
      case "settings": return <SettingsView />;
      case "ai-config": return <AIConfigView />;
      case "audit-logs": return <AuditLogsView />;
    }
  }
  switch (view) {
    case "submit-activity": return <SubmitActivityView />;
    case "my-activities": return <MyActivitiesView />;
    case "my-campaigns": return <MyCampaignsView />;
    case "notifications": return <NotificationsView />;
    case "achievements": return <AchievementsView />;
    case "profile": return <ProfileView />;
    case "dashboard": default: return role === "VOLUNTEER" ? <VolunteerDashboard /> : <AdminDashboard />;
  }
}

export function AppRoot() {
  const { booted, user, view, setView, lang, setUser, setBooted, setUnread, setSettings } = useAppStore();

  // boot: restore language choice, load session, settings, apply direction, hash sync
  useEffect(() => {
    // restore persisted language (skipHydration store — rehydrate after mount)
    useAppStore.persist.rehydrate();
    const onHash = () => setView(currentHashView());
    window.addEventListener("hashchange", onHash);
    setView(currentHashView());

    (async () => {
      try {
        const [meRes, settingsRes] = await Promise.all([
          api.get<{ user: any }>("/api/auth/me"),
          api.get<{ settings: Record<string, string> }>("/api/settings"),
        ]);
        setUser(meRes.user);
        setSettings(settingsRes.settings);
      } catch {
        /* offline — continue */
      } finally {
        setBooted(true);
      }
    })();

    return () => window.removeEventListener("hashchange", onHash);
     
  }, []);

  // language direction
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dirFor(lang);
  }, [lang]);

  // PWA service worker (skipped on localhost to keep HMR clean)
  useEffect(() => {
    if ("serviceWorker" in navigator && !window.location.hostname.startsWith("localhost") && !window.location.hostname.startsWith("127.")) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);

  // notification polling
  useEffect(() => {
    if (!user) return;
    let alive = true;
    const poll = () =>
      api.get<{ unread: number }>("/api/notifications")
        .then((d) => alive && useAppStore.getState().setUnread(d.unread))
        .catch(() => undefined);
    poll();
    const t = setInterval(poll, 30_000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [user]);

  if (!booted) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background">
        <div className="flex items-center gap-3">
          { }
          <img src="/icon.svg" alt="" className="h-10 w-10" />
          <div>
            <p className="text-lg font-extrabold text-primary">Green & Clean Malakand</p>
            <p className="text-xs text-muted-foreground">Together for a Cleaner, Greener Malakand</p>
          </div>
        </div>
        <Spinner />
      </div>
    );
  }

  const isAppView = !PUBLIC_VIEWS.includes(view) && user;
  const isLoginish = view === "login" || view === "register";

  // authed user on public login/register → redirect to dashboard
  const effectiveView = user && isLoginish ? (user.role === "VOLUNTEER" ? "dashboard" : "admin-dashboard") : view;
  // guest on protected view → login
  const needsLogin = !user && !PUBLIC_VIEWS.includes(view);

  if (needsLogin) {
    return (
      <PublicShell>
        <LoginView nextView={view} />
      </PublicShell>
    );
  }

  if (isAppView || user) {
    if (PUBLIC_VIEWS.includes(effectiveView) && effectiveView !== "login" && effectiveView !== "register") {
      // authed user browsing public site
      return (
        <PublicShell>
          <PublicViewRenderer view={effectiveView} />
          <AIChat />
        </PublicShell>
      );
    }
    return (
      <AppShell>
        <AppViewRenderer view={effectiveView} role={user?.role ?? "VOLUNTEER"} />
      </AppShell>
    );
  }

  return (
    <PublicShell>
      <PublicViewRenderer view={effectiveView} />
    </PublicShell>
  );
}
