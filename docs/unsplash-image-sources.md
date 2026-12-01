# Unsplash Image Sources — Clean & Green Malakand

All decorative photography in this application is sourced from [Unsplash](https://unsplash.com/)
and used under the current [Unsplash License](https://unsplash.com/license)
(free to use for commercial and non-commercial purposes, no permission needed, attribution appreciated).

Every file below was downloaded from the official Unsplash CDN (`images.unsplash.com`) — the
platform's authorized distribution channel — re-encoded with mozjpeg for web performance, and
stored locally so the app never depends on third-party hosting at runtime.

**Selection rules applied**

- Content of every image was visually verified against its intended placement.
- Images that communicate inaccurate environmental activity were rejected
  (e.g. a stock "cleanup" photo that turned out to be a premium Unsplash+ asset with watermark).
- Generic landscapes are never presented as actual Malakand project sites. Where imagery appears
  next to operational data (campaigns, dashboards) it is described as *illustrative*, not documentary.
- No photographer profiles could be reliably verified for individual CDN photo IDs at download time;
  credits below therefore reference the canonical CDN URL and photo ID. Photography credit belongs to
  the respective Unsplash contributors (photographer names are shown on each Unsplash photo page).

## Inventory

| File | Placement | Subject | Unsplash source (photo ID) |
|---|---|---|---|
| `hero/hero-valley.jpg` | Home hero background | Misty green mountain valley | `photo-1470071459604-3b5ec3a7fe05` |
| `hero/hero-hills.jpg` | Login visual panel | Rolling green hills (aerial) | `photo-1501854140801-50d01698950b` |
| `hero/hero-river.jpg` | Volunteer dashboard welcome banner | River through a green valley | `photo-1506744038136-46273834b3fb` |
| `nature/nature-forest-mist.jpg` | Reserve | Green forest in mist | `photo-1542273917363-3b1817f69a2d` |
| `nature/nature-forest-road.jpg` | About pillar card (Carbon/Ecosystem) | Aerial road through forest | `photo-1476231682828-37e571bc172f` |
| `nature/nature-sun-leaves.jpg` | Awareness-themed campaign banners | Sunlight through tree canopy | `photo-1518495973542-4542c06a5843` |
| `nature/nature-pines.jpg` | Reserve | Pine forest fog | `photo-1418065460487-3e41a6c84dc5` |
| `nature/nature-meadow-cliff.jpg` | Reserve | Mountain meadow and cliff | `photo-1426604966848-d7adac402bff` |
| `nature/nature-forest-path.jpg` | About hero background | Forest path | `photo-1516214104703-d870798883c5` |
| `nature/nature-flowers.jpg` | Reserve | Wildflowers in sunlight | `photo-1465146344425-f00d5f5c8f07` |
| `nature/nature-mountain-mist.jpg` | About photo strip | Mist over mountains | `photo-1469474968028-56623f02e42e` |
| `nature/nature-glen.jpg` | About pillar card (Clean & Green), default campaign banner | Green hills folding valley | `photo-1472214103451-9374bd1c798e` |
| `water/water-lake-sunset.jpg` | About pillar card (Water), About photo strip | Lake and peaks at dusk | `photo-1493246507139-91e8fad9978e` |
| `water/water-lake-dock.jpg` | Water-themed campaign banners | Dock on calm lake | `photo-1439066615861-d1af74d74000` |
| `water/water-lake-cabin.jpg` | Pillars page (Water Harvesting banner) | Lake cabin beneath mountains | `photo-1470770841072-f978cf4d019e` |
| `water/water-mountains.jpg` | Reserve | Mountain watershed | `photo-1464822759023-fed622ff2c3b` |
| `tree-plantation/tree-seedling-hands.jpg` | About "initiative" story image | Hands holding a seedling in soil | `photo-1542601906990-b4d3fb778b09` |
| `tree-plantation/tree-nursery.jpg` | About photo strip, plantation campaign banners | Seedlings in nursery trays | `photo-1466692476868-aef1dfb1e735` |
| `tree-plantation/tree-lone.jpg` | Pillars page (Carbon/Ecosystem banner) | Lone tree in open field | `photo-1502082553048-f009c37129b9` |
| `tree-plantation/tree-rows.jpg` | Reserve | Young plantation rows | `photo-1523741543316-beb7fc7023d8` |
| `cleanliness/clean-bins-segregation.jpg` | Pillars page (Clean & Green banner), waste/recycling campaign banners | Colour-coded waste segregation bins | `photo-1532996122724-e3c354a0b15b` |
| `cleanliness/clean-community-sorting.jpg` | About photo strip | Volunteers sorting donated goods | `photo-1593113598332-cd288d649433` |
| `recycling/recycle-bin.jpg` | Reserve | Recycling bin | `photo-1604187351574-c75ca79f5807` |
| `community/community-hands.jpg` | Reserve | Team hands joined | `photo-1582213782179-e0d53f98f2ca` |
| `community/community-together.jpg` | Reserve | Group of volunteers together | `photo-1529156069898-49953e39b3ac` |
| `community/community-sunset.jpg` | Register header band | Community group at sunset | `photo-1511632765486-a01980e01a18` |

To view an original photo page, search the photo ID at `https://unsplash.com/photos/<ID>` or paste
the CDN URL `https://images.unsplash.com/photo-<ID>` — the CDN asset is served directly by Unsplash.

## Asset directory structure

```
public/images/
  hero/            full-width banner photography
  nature/          forests, valleys, flowers (Malakand-inspired scenery)
  water/           rivers, lakes, watersheds (Pillar 2 imagery)
  cleanliness/     waste segregation, community sanitation
  recycling/       recycling-specific imagery
  tree-plantation/ seedlings, nurseries, plantation drives
  community/       volunteer participation
```

## Removed legacy assets

Sixteen undocumented JPGs (totalling ~7.9 MB, some individual files over 1 MB) that pre-dated this
design pass were removed from `public/images/` and replaced by the organised, compressed set above
(total ~4.1 MB for 26 optimised photos). Next.js `<Image>` performs on-demand responsive resizing,
AVIF/WebP conversion and caching on top of these files.

## Licensing compliance notes

- Unsplash License: all images above are free to use; attribution is provided in this inventory as a
  courtesy and in the site footer ("Photography: Unsplash contributors").
- No Unsplash+ (premium/licensed-only) assets are used; one candidate photo was rejected for this reason.
- No API keys are embedded in frontend code; images are static local assets.
- The Unsplash API was not used; no API-specific attribution automation was required.
