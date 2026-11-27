/* Generate all favicon / icon assets from the leaf emblem SVG. */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const ROOT = "/home/z/my-project";
const SVG = path.join(ROOT, "design/icon-emblem.svg");

async function renderPng(size) {
  return sharp(SVG, { density: 512 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();
}

// Build a PNG-compressed ICO container (valid per MSDN ICO format; supported by all modern browsers)
function buildIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  const entries = [];
  const blobs = [];
  let offset = 6 + 16 * images.length;
  for (const { size, buffer } of images) {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0); // width
    e.writeUInt8(size >= 256 ? 0 : size, 1); // height
    e.writeUInt8(0, 2); // palette
    e.writeUInt8(0, 3); // reserved
    e.writeUInt16LE(1, 4); // color planes
    e.writeUInt16LE(32, 6); // bits per pixel
    e.writeUInt32LE(buffer.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += buffer.length;
    entries.push(e);
    blobs.push(buffer);
  }
  return Buffer.concat([header, ...entries, ...blobs]);
}

(async () => {
  const sizes = [16, 32, 48, 64, 128, 180, 192, 512];
  const pngs = {};
  for (const s of sizes) pngs[s] = await renderPng(s);

  // favicon.ico — 16 + 32 + 48
  fs.writeFileSync(
    path.join(ROOT, "src/app/favicon.ico"),
    buildIco([16, 32, 48].map((s) => ({ size: s, buffer: pngs[s] })))
  );

  // App Router icons
  fs.writeFileSync(path.join(ROOT, "src/app/icon.svg"), fs.readFileSync(SVG));
  fs.writeFileSync(path.join(ROOT, "src/app/apple-icon.png"), pngs[180]);

  // Public brand mark (used by header/shell <img> + service worker precache)
  fs.writeFileSync(path.join(ROOT, "public/icon.svg"), fs.readFileSync(SVG));

  // PWA manifest icons
  fs.writeFileSync(path.join(ROOT, "public/icons/icon-192.png"), pngs[192]);
  fs.writeFileSync(path.join(ROOT, "public/icons/icon-512.png"), pngs[512]);

  // Preview for visual check
  fs.writeFileSync(path.join(ROOT, "design/preview-256.png"), await renderPng(256));
  fs.writeFileSync(path.join(ROOT, "design/preview-32.png"), pngs[32]);
  fs.writeFileSync(path.join(ROOT, "design/preview-16.png"), pngs[16]);

  console.log("favicon assets generated OK");
})().catch((e) => { console.error(e); process.exit(1); });
