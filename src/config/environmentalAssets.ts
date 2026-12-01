/**
 * Clean & Green Malakand — curated environmental visual assets.
 *
 * Photography is illustrative Unsplash imagery (not documentary local project
 * photos). Prefer these helpers over hardcoding paths in views so placements
 * stay consistent and source metadata remains discoverable.
 *
 * Full attribution inventory: docs/environmental-image-sources.md
 * (extends docs/unsplash-image-sources.md).
 */

export type AssetCategory =
  | "hero"
  | "nature"
  | "water"
  | "cleanliness"
  | "recycling"
  | "tree-plantation"
  | "community"
  | "awareness"
  | "campaigns"
  | "gallery"
  | "illustrations";

export interface EnvironmentalPhoto {
  /** Public path under /images */
  src: string;
  category: AssetCategory;
  /** Meaningful alt text for informative placements */
  alt: string;
  /** Unsplash CDN photo id (photo-<id>) */
  unsplashId: string;
  /** Intended primary placements */
  placements: string[];
  /** True when the file is present in public/images */
  available: boolean;
}

/** Lucide icon names used across public navigation / feature surfaces. */
export const LUCIDE_NAV_ICONS = {
  home: "Home",
  about: "Landmark",
  pillars: "Layers",
  activities: "ListChecks",
  map: "MapPinned",
  campaigns: "Megaphone",
  impact: "BarChart3",
  gallery: "Images",
  contact: "Mail",
  waste: "Trash2",
  recycling: "Recycle",
  plantation: "TreePine",
  community: "Users",
  water: "Droplets",
  notifications: "Bell",
  settings: "Settings",
  reports: "FileBarChart",
} as const;

export const ENVIRONMENTAL_PHOTOS: EnvironmentalPhoto[] = [
  // Hero
  { src: "/images/hero/hero-valley.jpg", category: "hero", alt: "Misty green mountain valley illustrating Malakand's landscape", unsplashId: "1470071459604-3b5ec3a7fe05", placements: ["home-hero"], available: true },
  { src: "/images/hero/hero-hills.jpg", category: "hero", alt: "Aerial rolling green hills", unsplashId: "1501854140801-50d01698950b", placements: ["login-panel"], available: true },
  { src: "/images/hero/hero-river.jpg", category: "hero", alt: "River winding through a green valley", unsplashId: "1506744038136-46273834b3fb", placements: ["volunteer-dashboard"], available: true },

  // Nature
  { src: "/images/nature/nature-forest-mist.jpg", category: "nature", alt: "Green forest in mist", unsplashId: "1542273917363-3b1817f69a2d", placements: ["gallery-illustrative", "home-atmosphere"], available: true },
  { src: "/images/nature/nature-forest-road.jpg", category: "nature", alt: "Aerial road through dense forest", unsplashId: "1476231682828-37e571bc172f", placements: ["about-pillar-carbon"], available: true },
  { src: "/images/nature/nature-sun-leaves.jpg", category: "nature", alt: "Sunlight through tree canopy", unsplashId: "1518495973542-4542c06a5843", placements: ["campaign-awareness"], available: true },
  { src: "/images/nature/nature-pines.jpg", category: "nature", alt: "Pine forest in fog", unsplashId: "1418065460487-3e41a6c84dc5", placements: ["gallery-illustrative"], available: true },
  { src: "/images/nature/nature-meadow-cliff.jpg", category: "nature", alt: "Mountain meadow and cliff", unsplashId: "1426604966848-d7adac402bff", placements: ["gallery-illustrative"], available: true },
  { src: "/images/nature/nature-forest-path.jpg", category: "nature", alt: "Path through a green forest", unsplashId: "1516214104703-d870798883c5", placements: ["about-hero"], available: true },
  { src: "/images/nature/nature-flowers.jpg", category: "nature", alt: "Wildflowers in sunlight", unsplashId: "1465146344425-f00d5f5c8f07", placements: ["gallery-illustrative"], available: true },
  { src: "/images/nature/nature-mountain-mist.jpg", category: "nature", alt: "Mist over green mountains", unsplashId: "1469474968028-56623f02e42e", placements: ["about-strip"], available: true },
  { src: "/images/nature/nature-glen.jpg", category: "nature", alt: "Green hills folding into a valley", unsplashId: "1472214103451-9374bd1c798e", placements: ["campaign-default", "about-pillar-clean"], available: true },
  { src: "/images/nature/nature-sunlit-path.jpg", category: "nature", alt: "Sunlit forest path through tall trees", unsplashId: "1441974231531-c6227db76b6e", placements: ["home-atmosphere", "gallery-illustrative", "contact-side"], available: true },
  { src: "/images/nature/nature-alpine-meadow.jpg", category: "nature", alt: "Alpine meadow with wildflowers and mountain peaks", unsplashId: "1615729947596-a598e5de0ab3", placements: ["gallery-illustrative", "impact-atmosphere"], available: true },

  // Water
  { src: "/images/water/water-lake-sunset.jpg", category: "water", alt: "Lake and peaks at dusk", unsplashId: "1493246507139-91e8fad9978e", placements: ["about-pillar-water", "about-strip"], available: true },
  { src: "/images/water/water-lake-dock.jpg", category: "water", alt: "Dock on a calm mountain lake", unsplashId: "1439066615861-d1af74d74000", placements: ["campaign-water"], available: true },
  { src: "/images/water/water-lake-cabin.jpg", category: "water", alt: "Lake cabin beneath mountains", unsplashId: "1470770841072-f978cf4d019e", placements: ["pillars-water-banner"], available: true },
  { src: "/images/water/water-mountains.jpg", category: "water", alt: "Mountain watershed landscape", unsplashId: "1464822759023-fed622ff2c3b", placements: ["gallery-illustrative"], available: true },
  { src: "/images/water/water-forest-shore.jpg", category: "water", alt: "Aerial view of forest meeting clean turquoise water", unsplashId: "1497436072909-60f360e1d4b1", placements: ["home-services-water", "gallery-illustrative"], available: true },
  { src: "/images/water/water-hands-clean.jpg", category: "water", alt: "Hands catching clean flowing water", unsplashId: "1574482620811-1aa16ffe3c82", placements: ["home-services-water", "pillars-water"], available: true },

  // Cleanliness / waste
  { src: "/images/cleanliness/clean-bins-segregation.jpg", category: "cleanliness", alt: "Colour-coded waste segregation bins", unsplashId: "1532996122724-e3c354a0b15b", placements: ["pillars-clean-banner", "campaign-waste"], available: true },
  { src: "/images/cleanliness/clean-community-sorting.jpg", category: "cleanliness", alt: "Community volunteers sorting materials outdoors", unsplashId: "1593113598332-cd288d649433", placements: ["about-strip"], available: true },
  { src: "/images/cleanliness/clean-volunteers-cleanup.jpg", category: "cleanliness", alt: "Volunteers collecting litter during a community cleanup", unsplashId: "1618477461853-cf6ed80faba5", placements: ["home-services-clean", "activity-fallback-clean", "gallery-illustrative"], available: true },

  // Recycling
  { src: "/images/recycling/recycle-bin.jpg", category: "recycling", alt: "Recycling bin for sorted waste", unsplashId: "1604187351574-c75ca79f5807", placements: ["home-services-recycle", "activity-fallback-recycle"], available: true },

  // Tree plantation
  { src: "/images/tree-plantation/tree-seedling-hands.jpg", category: "tree-plantation", alt: "Hands holding a seedling in soil", unsplashId: "1542601906990-b4d3fb778b09", placements: ["about-initiative"], available: true },
  { src: "/images/tree-plantation/tree-nursery.jpg", category: "tree-plantation", alt: "Seedlings growing in nursery trays", unsplashId: "1466692476868-aef1dfb1e735", placements: ["campaign-plantation", "about-strip"], available: true },
  { src: "/images/tree-plantation/tree-lone.jpg", category: "tree-plantation", alt: "Lone tree in an open field", unsplashId: "1502082553048-f009c37129b9", placements: ["pillars-carbon-banner"], available: true },
  { src: "/images/tree-plantation/tree-rows.jpg", category: "tree-plantation", alt: "Young plantation rows", unsplashId: "1523741543316-beb7fc7023d8", placements: ["gallery-illustrative", "home-services-trees"], available: true },
  { src: "/images/tree-plantation/tree-young-growth.jpg", category: "tree-plantation", alt: "Young green plants growing in fertile soil", unsplashId: "1625246333195-78d9c38ad449", placements: ["home-services-trees", "activity-fallback-trees"], available: true },
  { src: "/images/tree-plantation/tree-garden-tools.jpg", category: "tree-plantation", alt: "Garden tools and soil prepared for planting", unsplashId: "1416879595882-3373a0480b5b", placements: ["gallery-illustrative"], available: true },

  // Community
  { src: "/images/community/community-hands.jpg", category: "community", alt: "Team hands joined in solidarity", unsplashId: "1582213782179-e0d53f98f2ca", placements: ["home-services-community", "gallery-illustrative"], available: true },
  { src: "/images/community/community-together.jpg", category: "community", alt: "Group of volunteers standing together", unsplashId: "1529156069898-49953e39b3ac", placements: ["gallery-illustrative"], available: true },
  { src: "/images/community/community-sunset.jpg", category: "community", alt: "Community group gathered at sunset", unsplashId: "1511632765486-a01980e01a18", placements: ["register-header"], available: true },

  // Awareness
  { src: "/images/awareness/awareness-plastic-pollution.jpg", category: "awareness", alt: "Plastic waste illustrating pollution that community action addresses", unsplashId: "1530587191325-3db32d826c18", placements: ["home-services-awareness", "campaign-awareness", "gallery-illustrative"], available: true },
];

export function photoBySrc(src: string): EnvironmentalPhoto | undefined {
  return ENVIRONMENTAL_PHOTOS.find((p) => p.src === src);
}

export function photosForPlacement(placement: string): EnvironmentalPhoto[] {
  return ENVIRONMENTAL_PHOTOS.filter((p) => p.placements.includes(placement) && p.available);
}

/** Illustrative strip for gallery / atmosphere sections (max 8). */
export const GALLERY_ILLUSTRATIVE = [
  "/images/cleanliness/clean-volunteers-cleanup.jpg",
  "/images/tree-plantation/tree-young-growth.jpg",
  "/images/recycling/recycle-bin.jpg",
  "/images/water/water-forest-shore.jpg",
  "/images/nature/nature-sunlit-path.jpg",
  "/images/community/community-hands.jpg",
  "/images/awareness/awareness-plastic-pollution.jpg",
  "/images/tree-plantation/tree-rows.jpg",
] as const;

export const HOME_SERVICE_FEATURES = [
  {
    key: "clean",
    title: "Cleanliness & waste",
    text: "Street cleaning, segregation and responsible disposal — recorded with evidence.",
    image: "/images/cleanliness/clean-volunteers-cleanup.jpg",
    icon3d: "cat-trash" as const,
    lucideHint: "Trash2",
  },
  {
    key: "recycle",
    title: "Recycling",
    text: "Sorted recycling streams that keep materials in circulation and out of dumps.",
    image: "/images/recycling/recycle-bin.jpg",
    icon3d: "cat-recycle" as const,
    lucideHint: "Recycle",
  },
  {
    key: "trees",
    title: "Tree plantation",
    text: "Nurseries, plantation drives and survival tracking across the Division.",
    image: "/images/tree-plantation/tree-young-growth.jpg",
    icon3d: "cat-tree" as const,
    lucideHint: "TreePine",
  },
  {
    key: "water",
    title: "Water conservation",
    text: "Watershed care, springs and harvesting practices for climate resilience.",
    image: "/images/water/water-hands-clean.jpg",
    icon3d: "pillar-water" as const,
    lucideHint: "Droplets",
  },
] as const;

/** Deterministic illustrative banner for a campaign title/category. */
export function campaignBannerSrc(title: string, categoryName = ""): string {
  const hay = `${categoryName} ${title}`.toLowerCase();
  if (hay.includes("plant") || hay.includes("tree") || hay.includes("forest")) {
    return "/images/tree-plantation/tree-nursery.jpg";
  }
  if (hay.includes("waste") || hay.includes("recycl") || hay.includes("clean") || hay.includes("litter") || hay.includes("plastic")) {
    return "/images/cleanliness/clean-bins-segregation.jpg";
  }
  if (hay.includes("water") || hay.includes("river") || hay.includes("spring")) {
    return "/images/water/water-lake-dock.jpg";
  }
  if (hay.includes("awareness") || hay.includes("education")) {
    return "/images/awareness/awareness-plastic-pollution.jpg";
  }
  return "/images/nature/nature-glen.jpg";
}

/** Fallback cover when an activity has no attached photo. */
export function activityFallbackSrc(categoryName = "", title = ""): string {
  const hay = `${categoryName} ${title}`.toLowerCase();
  if (hay.includes("plant") || hay.includes("tree") || hay.includes("forest") || hay.includes("nursery")) {
    return "/images/tree-plantation/tree-young-growth.jpg";
  }
  if (hay.includes("recycl")) return "/images/recycling/recycle-bin.jpg";
  if (hay.includes("waste") || hay.includes("clean") || hay.includes("litter") || hay.includes("sanitation")) {
    return "/images/cleanliness/clean-volunteers-cleanup.jpg";
  }
  if (hay.includes("water") || hay.includes("river") || hay.includes("spring")) {
    return "/images/water/water-hands-clean.jpg";
  }
  if (hay.includes("awareness") || hay.includes("education") || hay.includes("school")) {
    return "/images/awareness/awareness-plastic-pollution.jpg";
  }
  return "/images/nature/nature-sunlit-path.jpg";
}

export function pillarBannerSrc(key?: string | null): string {
  if (key === "WATER_HARVESTING") return "/images/water/water-lake-cabin.jpg";
  if (key === "CARBON_ECOSYSTEM") return "/images/tree-plantation/tree-lone.jpg";
  return "/images/cleanliness/clean-bins-segregation.jpg";
}
