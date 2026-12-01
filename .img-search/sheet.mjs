import sharp from "sharp";
import { readdirSync } from "fs";
const dir = ".img-search/thumbs";
const files = readdirSync(dir).filter(f => f.endsWith(".jpg")).sort();
const COLS = 5, W = 240, H = 200, LABEL = 20;
const rows = Math.ceil(files.length / COLS);
const composites = [];
for (let i = 0; i < files.length; i++) {
  const col = i % COLS, row = Math.floor(i / COLS);
  const img = await sharp(`${dir}/${files[i]}`).resize(W, H - LABEL, { fit: "cover" }).toBuffer();
  const num = files[i].replace(".jpg", "");
  const label = Buffer.from(`<svg width="${W}" height="${LABEL}"><rect width="100%" height="100%" fill="black"/><text x="50%" y="14" font-size="14" fill="white" text-anchor="middle" font-family="sans-serif" font-weight="bold">${num}</text></svg>`);
  composites.push({ input: img, left: col * W, top: row * H });
  composites.push({ input: label, left: col * W, top: row * H + (H - LABEL) });
}
await sharp({ create: { width: COLS * W, height: rows * H, channels: 3, background: "white" } })
  .composite(composites).jpeg({ quality: 80 }).toFile(".img-search/contact-sheet.jpg");
console.log("done", files.length, "images");
