# Environmental Image & Icon Sources — Clean & Green Malakand

This document extends [`unsplash-image-sources.md`](./unsplash-image-sources.md) with the
2026 visual enhancement pass: newly curated Unsplash photographs, Lucide icon usage,
3D illustration inventory, and integration notes.

**Policy reminder:** Landscape and activity photography is *illustrative*. It is never
presented as documentary photography of a specific Malakand local-government project site.

## Missing API requirement

`UNSPLASH_ACCESS_KEY` is **not** configured in `.env`. Official Unsplash Search API calls
were therefore not used. New photographs were selected by:

1. Content-verified CDN fetches of known Unsplash photo IDs (`images.unsplash.com`).
2. Visual inspection of each candidate before acceptance.
3. Local re-encoding / resize into `public/images/`.

To enable API-backed discovery later, add:

```
UNSPLASH_ACCESS_KEY=your_access_key_here
```

and keep the key server-side only.

---

## Newly added photographs (this pass)

| File | Category | Unsplash photo ID | Intended placements |
|---|---|---|---|
| `nature/nature-sunlit-path.jpg` | Nature | `1441974231531-c6227db76b6e` | Home atmosphere, Contact side panel, Gallery illustrative |
| `nature/nature-alpine-meadow.jpg` | Nature | `1615729947596-a598e5de0ab3` | Impact header atmosphere, Gallery |
| `water/water-forest-shore.jpg` | Water | `1497436072909-60f360e1d4b1` | Home services, About strip, Gallery |
| `water/water-hands-clean.jpg` | Water | `1574482620811-1aa16ffe3c82` | Home water service card |
| `awareness/awareness-plastic-pollution.jpg` | Awareness | `1530587191325-3db32d826c18` | Awareness campaigns, Gallery |
| `cleanliness/clean-volunteers-cleanup.jpg` | Cleanliness | `1618477461853-cf6ed80faba5` | Home cleanliness service, Activity fallbacks |
| `tree-plantation/tree-young-growth.jpg` | Plantation | `1625246333195-78d9c38ad449` | Home plantation service, Activity fallbacks |
| `tree-plantation/tree-garden-tools.jpg` | Plantation | `1416879595882-3373a0480b5b` | Gallery illustrative |

CDN pattern: `https://images.unsplash.com/photo-<ID>`  
Photo page pattern: search the ID on Unsplash or open the CDN URL (photographer credit appears on the Unsplash photo page).

### Rejected during content review

| Candidate ID | Reason |
|---|---|
| `1591195853828-11db59a44f6b` | Fashion / denim product shot |
| `1566576912321-d58ddd7a6088` | Video-game figurines |
| `1558611848-73f7eb4001a1` | Indoor gym / fitness |
| `1581578731548-c64695cc6952` | Indoor window cleaning (not civic outdoor environment) |
| `1464226184884-fa280b87c399` | Market vegetables — weak civic-environment fit |

---

## Previously curated photographs (retained)

See `docs/unsplash-image-sources.md` for the full prior inventory (hero, nature, water,
cleanliness, recycling, tree-plantation, community). All remain in use.

---

## Lucide icons (public surfaces)

Package: `lucide-react` (already in `package.json`).

| Area | Icons |
|---|---|
| Public nav | `Home`, `Landmark`, `Layers`, `ListChecks`, `MapPinned`, `Megaphone`, `BarChart3`, `Images`, `Mail` |
| Home stats / CTAs | `Leaf`, `ClipboardCheck`, `TreePine`, `Users`, `Trash2`, `Recycle`, `Clock`, `MapPin`, `Camera`, `HeartHandshake`, `Award`, `Landmark`, `BarChart3`, `ArrowRight` |
| Contact | `Mail`, `Phone`, `MapPin`, `SendHorizonal`, `MessageSquareText`, `HelpCircle`, `Leaf` |
| Campaigns | `Megaphone`, `CalendarDays`, `MapPin`, `User`, `Users`, `ClipboardCheck`, `CheckCircle2`, `Target`, `BadgeCheck`, `Info` |
| Impact | `ClipboardCheck`, `TreePine`, `Trash2`, `Recycle`, `Clock`, `Users`, `MapPin`, `Ruler`, `BarChart3`, `Globe2`, `Award`, `Printer`, `ShieldCheck`, `Leaf` |

Compact UI controls use Lucide (often inside the CSS `Icon3D` chip). Feature cards use
`Icon3DImage` WebP illustrations.

---

## 3D environmental illustrations (retained)

Location: `public/icons3d/`

| Asset | Role |
|---|---|
| `pillar-clean-green.webp` | Clean & Green pillar |
| `pillar-water.webp` | Water Harvesting pillar |
| `pillar-carbon.webp` | Carbon / Ecosystem pillar |
| `cat-*.webp` (18 assets) | Activity category illustrations (trash, recycle, tree, sprout, …) |

Registry: `src/components/shared/Icon3DImage.tsx`  
CSS chip system: `src/components/shared/Icon3D.tsx`

---

## Asset configuration

Central registry: `src/config/environmentalAssets.ts`

Helpers:

- `campaignBannerSrc(title, category)`
- `activityFallbackSrc(category, title)`
- `pillarBannerSrc(key)`
- `HOME_SERVICE_FEATURES` / `GALLERY_ILLUSTRATIVE`

---

## Directory structure

```
public/images/
  hero/
  nature/
  water/
  cleanliness/
  recycling/
  tree-plantation/
  community/
  awareness/          ← new
public/icons3d/       ← glossy 3D WebP illustrations
src/config/environmentalAssets.ts
src/components/shared/Icon3D.tsx
src/components/shared/Icon3DImage.tsx
```

Legacy loose JPGs under `public/images/*.jpg` (root) are superseded by the organised
folders above and are not referenced by the app routes.
