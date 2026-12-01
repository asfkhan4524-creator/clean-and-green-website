import { mkdirSync, writeFileSync, existsSync } from "fs";
import { dirname } from "path";

const SELECTED = [
  // [cdnId, outPath, width, quality, note]
  ["1441974231531-c6227db76b6e", "nature/nature-sunlit-path.jpg", 1400, 78],
  ["1615729947596-a598e5de0ab3", "nature/nature-alpine-meadow.jpg", 1280, 78],
  ["1497436072909-60f360e1d4b1", "water/water-forest-shore.jpg", 1400, 78],
  ["1574482620811-1aa16ffe3c82", "water/water-hands-clean.jpg", 1280, 80],
  ["1530587191325-3db32d826c18", "awareness/awareness-plastic-pollution.jpg", 1280, 78],
  ["1618477461853-cf6ed80faba5", "cleanliness/clean-volunteers-cleanup.jpg", 1400, 78],
  ["1625246333195-78d9c38ad449", "tree-plantation/tree-young-growth.jpg", 1280, 78],
  ["1416879595882-3373a0480b5b", "tree-plantation/tree-garden-tools.jpg", 1280, 78],
];

let sharp;
try {
  sharp = (await import("sharp")).default;
} catch {
  sharp = null;
  console.log("sharp unavailable — saving resized JPEG via fetch params only");
}

const BASE = "public/images";
for (const [id, out, w, q] of SELECTED) {
  const dest = `${BASE}/${out}`;
  mkdirSync(dirname(dest), { recursive: true });
  const url = `https://images.unsplash.com/photo-${id}?w=${w}&q=${q}&fm=jpg&fit=max`;
  const res = await fetch(url);
  if (!res.ok) {
    console.error("FAIL", id, res.status);
    continue;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  if (sharp) {
    await sharp(buf)
      .jpeg({ quality: q, mozjpeg: true, chromaSubsampling: "4:2:0" })
      .resize({ width: w, withoutEnlargement: true })
      .toFile(dest);
  } else {
    writeFileSync(dest, buf);
  }
  console.log("OK", out, existsSync(dest));
}
console.log("ALL DONE");
