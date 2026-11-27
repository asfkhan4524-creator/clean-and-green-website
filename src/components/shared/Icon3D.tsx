"use client";

import { cn } from "@/lib/utils";

/**
 * Icon3D — a lightweight, reusable 3D-style icon system.
 *
 * Pure CSS dimensional treatment (layered gradients, inset highlights,
 * coloured soft shadows). No WebGL, no 3D libraries — fast on all devices.
 *
 * One consistent visual language:
 *  - squircle chip, diagonal gradient per theme
 *  - inset top highlight + bottom shade for extrusion
 *  - soft brand-coloured drop shadow beneath
 *  - icon carries a subtle drop-shadow for depth
 *  - optional hover elevation (auto-disabled for reduced motion / touch)
 */

export type Icon3DTheme =
  | "forest"   // deep forest green (primary brand)
  | "emerald"  // fresh emerald green
  | "leaf"     // light leafy green
  | "mint"     // soft mint (light chip, dark icon)
  | "gold"     // golden yellow accent (dark icon)
  | "river"    // clean water teal
  | "earth"    // earthy brown
  | "sky"      // muted sky
  | "slate"    // neutral slate
  | "rose";    // alerts / moderation

export type Icon3DSize = "xs" | "sm" | "md" | "lg" | "xl" | "hero";

interface ThemeSpec {
  gradient: string;
  shadow: string;
  iconColor: string;
  border: string;
}

const THEMES: Record<Icon3DTheme, ThemeSpec> = {
  forest: {
    gradient: "linear-gradient(135deg, #0E5C44 0%, #063B2B 100%)",
    shadow: "rgba(6, 59, 43, 0.45)",
    iconColor: "#DFF0E6",
    border: "rgba(255,255,255,0.22)",
  },
  emerald: {
    gradient: "linear-gradient(135deg, #12A878 0%, #087F5B 100%)",
    shadow: "rgba(8, 127, 91, 0.42)",
    iconColor: "#F2FBF6",
    border: "rgba(255,255,255,0.28)",
  },
  leaf: {
    gradient: "linear-gradient(135deg, #9DCB8F 0%, #6BA368 100%)",
    shadow: "rgba(107, 163, 104, 0.4)",
    iconColor: "#FDFEFB",
    border: "rgba(255,255,255,0.35)",
  },
  mint: {
    gradient: "linear-gradient(135deg, #EAF6EE 0%, #CBE6D5 100%)",
    shadow: "rgba(8, 127, 91, 0.22)",
    iconColor: "#087F5B",
    border: "rgba(255,255,255,0.9)",
  },
  gold: {
    gradient: "linear-gradient(135deg, #E9CB6E 0%, #D8B34A 55%, #C29A2E 100%)",
    shadow: "rgba(216, 179, 74, 0.45)",
    iconColor: "#063B2B",
    border: "rgba(255,255,255,0.4)",
  },
  river: {
    gradient: "linear-gradient(135deg, #1B8A80 0%, #10645D 100%)",
    shadow: "rgba(16, 100, 93, 0.4)",
    iconColor: "#EFFAF8",
    border: "rgba(255,255,255,0.25)",
  },
  earth: {
    gradient: "linear-gradient(135deg, #A8814E 0%, #85663A 100%)",
    shadow: "rgba(133, 102, 58, 0.4)",
    iconColor: "#FBF6EC",
    border: "rgba(255,255,255,0.28)",
  },
  sky: {
    gradient: "linear-gradient(135deg, #5FA8A0 0%, #3D837C 100%)",
    shadow: "rgba(61, 131, 124, 0.38)",
    iconColor: "#F4FBFA",
    border: "rgba(255,255,255,0.3)",
  },
  slate: {
    gradient: "linear-gradient(135deg, #7C8B82 0%, #5C6B62 100%)",
    shadow: "rgba(92, 107, 98, 0.38)",
    iconColor: "#F4F8F5",
    border: "rgba(255,255,255,0.25)",
  },
  rose: {
    gradient: "linear-gradient(135deg, #D4635C 0%, #B3261E 100%)",
    shadow: "rgba(179, 38, 30, 0.38)",
    iconColor: "#FFF3F2",
    border: "rgba(255,255,255,0.28)",
  },
};

const SIZES: Record<Icon3DSize, { box: number; icon: number; radius: number; round: string }> = {
  xs: { box: 30, icon: 15, radius: 9, round: "rounded-[9px]" },
  sm: { box: 36, icon: 18, radius: 11, round: "rounded-[11px]" },
  md: { box: 44, icon: 22, radius: 13, round: "rounded-[13px]" },
  lg: { box: 56, icon: 28, radius: 17, round: "rounded-[17px]" },
  xl: { box: 72, icon: 36, radius: 22, round: "rounded-[22px]" },
  hero: { box: 88, icon: 44, radius: 26, round: "rounded-[26px]" },
};

export interface Icon3DProps {
  icon: React.ElementType;
  theme?: Icon3DTheme;
  size?: Icon3DSize;
  className?: string;
  /** Adds hover elevation + press feedback. */
  interactive?: boolean;
  /** Accessible label when the icon is the only content of a control. */
  label?: string;
}

export function Icon3D({
  icon: Icon,
  theme = "emerald",
  size = "md",
  className,
  interactive = false,
  label,
}: Icon3DProps) {
  const t = THEMES[theme];
  const s = SIZES[size];
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "icon3d inline-flex shrink-0 select-none items-center justify-center",
        s.round,
        interactive && "icon3d-interactive",
        className,
      )}
      style={{
        width: s.box,
        height: s.box,
        borderRadius: s.radius,
        background: t.gradient,
        border: `1px solid ${t.border}`,
        // @ts-expect-error css custom property
        "--i3d-shadow": t.shadow,
      }}
    >
      <Icon
        style={{
          width: s.icon,
          height: s.icon,
          color: t.iconColor,
        }}
        strokeWidth={2.2}
      />
    </span>
  );
}

/**
 * Feature3D — a large 3D icon inside a soft tinted tile.
 * Used for "How it works" steps, feature grids, onboarding.
 */
export function Feature3D({
  icon: Icon,
  theme = "emerald",
  size = "lg",
  className,
  label,
}: {
  icon: React.ElementType;
  theme?: Icon3DTheme;
  size?: Icon3DSize;
  className?: string;
  label?: string;
}) {
  return (
    <span className={cn("inline-flex items-center justify-center rounded-2xl bg-gradient-to-b from-white to-secondary/70 p-2.5 shadow-[0_10px_24px_-12px_rgba(6,59,43,0.35)] ring-1 ring-border/60", className)}>
      <Icon3D icon={Icon} theme={theme} size={size} label={label} />
    </span>
  );
}

/**
 * NavIcon3D — compact 3D chip tuned for navigation menus (14-16px icons,
 * flatter depth so menus stay crisp at small sizes).
 */
export function NavIcon3D({
  icon: Icon,
  active = false,
  className,
  label,
}: {
  icon: React.ElementType;
  active?: boolean;
  className?: string;
  label?: string;
}) {
  return (
    <span
      aria-hidden={label ? undefined : true}
      aria-label={label}
      className={cn(
        "icon3d inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] transition-transform duration-200",
        active ? "icon3d-nav-active" : "icon3d-nav",
        className,
      )}
    >
      <Icon className="h-4 w-4" strokeWidth={2.2} />
    </span>
  );
}

/** Convenience registry: semantic theme for common platform concepts. */
export const ICON3D_SEMANTIC = {
  dashboard: "forest",
  submit: "emerald",
  activities: "leaf",
  campaigns: "gold",
  notifications: "gold",
  achievements: "gold",
  profile: "mint",
  verification: "river",
  map: "river",
  reports: "sky",
  volunteers: "emerald",
  users: "emerald",
  geography: "river",
  categories: "leaf",
  settings: "slate",
  ai: "earth",
  audit: "slate",
  waste: "rose",
  trees: "leaf",
  water: "river",
  community: "emerald",
} as const;
