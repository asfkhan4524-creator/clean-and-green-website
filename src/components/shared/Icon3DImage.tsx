"use client";

import { cn } from "@/lib/utils";

/**
 * Icon3DImage — premium AI-generated 3D icon assets (WebP, transparent alpha).
 *
 * Design system roles:
 *  - Icon3D (CSS chip + Lucide): compact interface controls — navigation,
 *    stat tiles, buttons, table actions. Crisp and restrained at 14-44px.
 *  - Icon3DImage (this component): illustrated glossy 3D family for feature
 *    surfaces — pillar banners, service/category cards, pickers, hero spots.
 *    Rendered at 20-96px from 512px masters, so they stay sharp on retina.
 *
 * All assets share one visual language: glossy rounded 3D forms, forest /
 * emerald / leaf-green gradients, soft studio light, transparent background.
 */

export const ICON3D_ASSETS = {
  "pillar-clean-green": "/icons3d/pillar-clean-green.webp",
  "pillar-water": "/icons3d/pillar-water.webp",
  "pillar-carbon": "/icons3d/pillar-carbon.webp",
  "cat-brush": "/icons3d/cat-brush.webp",
  "cat-trash": "/icons3d/cat-trash.webp",
  "cat-split": "/icons3d/cat-split.webp",
  "cat-recycle": "/icons3d/cat-recycle.webp",
  "cat-sprout": "/icons3d/cat-sprout.webp",
  "cat-tree": "/icons3d/cat-tree.webp",
  "cat-leaf": "/icons3d/cat-leaf.webp",
  "cat-paintbrush": "/icons3d/cat-paintbrush.webp",
  "cat-park": "/icons3d/cat-park.webp",
  "cat-megaphone": "/icons3d/cat-megaphone.webp",
  "cat-school": "/icons3d/cat-school.webp",
  "cat-more": "/icons3d/cat-more.webp",
  "cat-dam": "/icons3d/cat-dam.webp",
  "cat-mountain": "/icons3d/cat-mountain.webp",
  "cat-shield": "/icons3d/cat-shield.webp",
  "cat-waves": "/icons3d/cat-waves.webp",
  "cat-forest": "/icons3d/cat-forest.webp",
  "cat-coins": "/icons3d/cat-coins.webp",
} as const;

export type Icon3DAssetName = keyof typeof ICON3D_ASSETS;

/**
 * Map a platform icon name (ActivityCategory.icon / Pillar.icon strings from
 * the database) to its 3D asset. Returns null when no asset exists — callers
 * should fall back to the CSS Icon3D chip.
 */
const ICON_NAME_TO_ASSET: Record<string, Icon3DAssetName> = {
  brush: "cat-brush",
  trash: "cat-trash",
  split: "cat-split",
  recycle: "cat-recycle",
  sprout: "cat-sprout",
  tree: "cat-tree",
  leaf: "cat-leaf",
  paintbrush: "cat-paintbrush",
  park: "cat-park",
  megaphone: "cat-megaphone",
  school: "cat-school",
  more: "cat-more",
  droplets: "pillar-water",
  dam: "cat-dam",
  mountain: "cat-mountain",
  shield: "cat-shield",
  waves: "cat-waves",
  forest: "cat-forest",
  globe: "cat-more",
  coins: "cat-coins",
};

export function assetForIconName(icon?: string | null): Icon3DAssetName | null {
  if (!icon) return null;
  return ICON_NAME_TO_ASSET[icon] ?? null;
}

/** Pillar key → 3D asset. */
export function pillarAsset(key?: string | null): Icon3DAssetName {
  if (key === "WATER_HARVESTING") return "pillar-water";
  if (key === "CARBON_ECOSYSTEM") return "pillar-carbon";
  return "pillar-clean-green";
}

export interface Icon3DImageProps {
  /** Asset key; null renders nothing so callers can fall back gracefully. */
  name: Icon3DAssetName | null;
  /** Display size in px (asset is 512px, safe up to ~128px on retina). */
  size?: number;
  className?: string;
  /** Accessible name — omit for purely decorative usage. */
  label?: string;
  /** Hover lift + press feedback. */
  interactive?: boolean;
  /** Gentle floating loop for selected hero spots (respects reduced motion). */
  floating?: boolean;
}

export function Icon3DImage({
  name,
  size = 48,
  className,
  label,
  interactive = false,
  floating = false,
}: Icon3DImageProps) {
  if (!name) return null;
  return (
    <img
      src={ICON3D_ASSETS[name]}
      alt={label ?? ""}
      aria-hidden={label ? undefined : true}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={cn(
        "icon3d-img shrink-0 select-none object-contain",
        interactive && "icon3d-img-interactive",
        floating && "icon3d-img-float",
        className,
      )}
      style={{ width: size, height: size }}
    />
  );
}

/**
 * Icon3DImageTile — places a 3D icon image inside a soft tile so it reads on
 * any surface (photo banners, tinted cards). variant "light" for dark/photo
 * backdrops, "card" for light surfaces.
 */
export function Icon3DImageTile({
  name,
  size = 56,
  pad = 10,
  variant = "card",
  className,
  label,
  interactive = false,
}: {
  name: Icon3DAssetName | null;
  size?: number;
  pad?: number;
  variant?: "card" | "light";
  className?: string;
  label?: string;
  interactive?: boolean;
}) {
  if (!name) return null;
  return (
    <span
      className={cn(
        "icon3d-img-tile inline-flex shrink-0 items-center justify-center rounded-2xl",
        variant === "light" ? "icon3d-img-tile-dark" : "icon3d-img-tile-card",
        className,
      )}
      style={{ padding: pad }}
    >
      <Icon3DImage name={name} size={size} label={label} interactive={interactive} />
    </span>
  );
}
