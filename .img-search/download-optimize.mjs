import sharp from "sharp";
import { mkdirSync } from "fs";

// Selected & content-verified Unsplash photos (free license)
const SELECTED = [
  // [cdnId, outPath, width, quality]
  ["1470071459604-3b5ec3a7fe05", "hero/hero-valley.jpg", 1920, 78],
  ["1501854140801-50d01698950b", "hero/hero-hills.jpg", 1600, 78],
  ["1506744038136-46273834b3fb", "hero/hero-river.jpg", 1600, 78],
  ["1542273917363-3b1817f69a2d", "nature/nature-forest-mist.jpg", 1280, 76],
  ["1476231682828-37e571bc172f", "nature/nature-forest-road.jpg", 1280, 76],
  ["1518495973542-4542c06a5843", "nature/nature-sun-leaves.jpg", 1280, 76],
  ["1418065460487-3e41a6c84dc5", "nature/nature-pines.jpg", 1280, 76],
  ["1426604966848-d7adac402bff", "nature/nature-meadow-cliff.jpg", 1280, 76],
  ["1516214104703-d870798883c5", "nature/nature-forest-path.jpg", 1280, 76],
  ["1465146344425-f00d5f5c8f07", "nature/nature-flowers.jpg", 1280, 76],
  ["1469474968028-56623f02e42e", "nature/nature-mountain-mist.jpg", 1280, 76],
  ["1472214103451-9374bd1c798e", "nature/nature-glen.jpg", 1280, 76],
  ["1493246507139-91e8fad9978e", "water/water-lake-sunset.jpg", 1280, 76],
  ["1439066615861-d1af74d74000", "water/water-lake-dock.jpg", 1280, 76],
  ["1470770841072-f978cf4d019e", "water/water-lake-cabin.jpg", 1280, 76],
  ["1464822759023-fed622ff2c3b", "water/water-mountains.jpg", 1280, 76],
  ["1542601906990-b4d3fb778b09", "tree-plantation/tree-seedling-hands.jpg", 1280, 78],
  ["1466692476868-aef1dfb1e735", "tree-plantation/tree-nursery.jpg", 1280, 76],
  ["1502082553048-f009c37129b9", "tree-plantation/tree-lone.jpg", 1280, 76],
  ["1523741543316-beb7fc7023d8", "tree-plantation/tree-rows.jpg", 1280, 76],
  ["1532996122724-e3c354a0b15b", "cleanliness/clean-bins-segregation.jpg", 1280, 78],
  ["1593113598332-cd288d649433", "cleanliness/clean-community-sorting.jpg", 1280, 76],
  ["1604187351574-c75ca79f5807", "recycling/recycle-bin.jpg", 1280, 78],
  ["1582213782179-e0d53f98f2ca", "community/community-hands.jpg", 1280, 76],
  ["1529156069898-49953e39b3ac", "community/community-together.jpg", 1280, 76],
  ["1511632765486-a01980e01a18", "community/community-sunset.jpg", 1280, 76],
  ["1441974231531-c6227db76b6e", "nature/nature-sunlit-path.jpg", 1400, 78],
  ["1615729947596-a598e5de0ab3", "nature/nature-alpine-meadow.jpg", 1280, 78],
  ["1497436072909-60f360e1d4b1", "water/water-forest-shore.jpg", 1400, 78],
  ["1574482620811-1aa16ffe3c82", "water/water-hands-clean.jpg", 1280, 80],
  ["1530587191325-3db32d826c18", "awareness/awareness-plastic-pollution.jpg", 1280, 78],
  ["1618477461853-cf6ed80faba5", "cleanliness/clean-volunteers-cleanup.jpg", 1400, 78],
  ["1625246333195-78d9c38ad449", "tree-plantation/tree-young-growth.jpg", 1280, 78],
  ["1416879595882-3373a0480b5b", "tree-plantation/tree-garden-tools.jpg", 1280, 78],
];

const BASE = "public/images";
for (const [id, out, w, q] of SELECTED) {
  const dest = `${BASE}/${out}`;
  mkdirSync(dest.split("/").slice(0, -1).join("/"), { recursive: true });
  const url = `https://images.unsplash.com/photo-${id}?w=${w}&q=${q}&fm=jpg&fit=max`;
  const res = await fetch(url);
  if (!res.ok) { console.error(`FAIL ${id}: ${res.status}`); continue; }
  const buf = Buffer.from(await res.arrayBuffer());
  await sharp(buf).jpeg({ quality: q, mozjpeg: true, chromaSubsampling: "4:2:0" })
    .resize({ width: w, withoutEnlargement: true })
    .toFile(dest);
  console.log(`OK ${out}`);
}
console.log("ALL DONE");
