"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SessionUser } from "@/lib/auth";

export type Lang = "en" | "ur" | "ps";

export interface GeoNode {
  id: string;
  name: string;
  code?: string | null;
  lat?: number | null;
  lng?: number | null;
  tehsils?: GeoNode[];
  ucs?: GeoNode[];
  localities?: GeoNode[];
}

interface AppState {
  booted: boolean;
  user: SessionUser | null;
  view: string;
  lang: Lang;
  unread: number;
  geo: GeoNode[]; // districts tree
  settings: Record<string, string>;

  setBooted: (v: boolean) => void;
  setUser: (u: SessionUser | null) => void;
  setView: (v: string) => void;
  setLang: (l: Lang) => void;
  setUnread: (n: number) => void;
  setGeo: (g: GeoNode[]) => void;
  setSettings: (s: Record<string, string>) => void;
  navigate: (view: string) => void;
}

export function currentHashView(): string {
  if (typeof window === "undefined") return "home";
  const h = window.location.hash.replace(/^#\/?/, "").trim();
  return h || "home";
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      booted: false,
      user: null,
      view: "home",
      lang: "en",
      unread: 0,
      geo: [],
      settings: {},

      setBooted: (v) => set({ booted: v }),
      setUser: (u) => set({ user: u }),
      setView: (v) => set({ view: v }),
      setLang: (l) => set({ lang: l }),
      setUnread: (n) => set({ unread: n }),
      setGeo: (g) => set({ geo: g }),
      setSettings: (s) => set({ settings: s }),
      navigate: (view) => {
        if (typeof window !== "undefined") {
          window.location.hash = `/${view}`;
        }
        set({ view });
        if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      },
    }),
    {
      // Persist the visitor's language choice across reloads/sessions.
      // skipHydration avoids SSR/client text mismatch — AppRoot rehydrates
      // explicitly after mount so the first client render matches the server.
      name: "gcm-lang",
      partialize: (s) => ({ lang: s.lang }),
      skipHydration: true,
    }
  )
);

/** Extract district/tehsil/uc names for an activity given geo tree */
export function geoNames(
  geo: GeoNode[],
  districtId?: string | null,
  tehsilId?: string | null,
  ucId?: string | null
): { district?: string; tehsil?: string; uc?: string } {
  const d = geo.find((x) => x.id === districtId);
  const t = d?.tehsils?.find((x) => x.id === tehsilId);
  const u = t?.ucs?.find((x) => x.id === ucId);
  return { district: d?.name, tehsil: t?.name, uc: u?.name };
}
