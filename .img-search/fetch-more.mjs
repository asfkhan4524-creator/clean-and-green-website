import { mkdirSync, writeFileSync } from "fs";

// Known numeric Unsplash CDN IDs — content will be visually verified before use.
const IDS = [
  "1532996122724-e3c354a0b15b", // already have (bins) — skip later
  "1604187351574-c75ca79f5807", // already have recycle bin
  "1615729947596-a598e5de0ab3", // green landscape
  "1542601906990-b4d3fb778b09", // seedling hands — have
  "1466692476868-aef1dfb1e735", // nursery — have
  "1503596476-1d7f022a4d6e", // recycling bottles stacked
  "1528324267254-4a8f8c8c8c8c", // junk
  "1574670655206-6b13bf6f267a", // recycle hands
  "1528328875324-8a1c7e502042", // failed earlier
  "1558611848-73f7eb4001a1",
  "1595278305742-0a4b0d0c0c0c",
  "1497436072909-60f360e1d4b1", // green mountains aerial
  "1470114716159-e785dd93c2d7", // recycling center
  "1604187351923", // incomplete
  "1595278069441-2a64c63b0d86",
  "1550985543-4b7cb27f3d0b", // trash pickup
  "1621451538883-cc9b5a0e5e5e",
  "1481761289552-381112072c12", // park green
  "1444858297081-29131d4b0f5e", // city park
  "1464226184884-fa280b87c399", // gardening
  "1523341730411-b2e2e2b2e2b2",
  "1518531933037-91b2f5f315cc", // plant leaves
  "1416879595882-3373a0480b5b", // gardening plants
  "1458668383970-b322d2a0e0e0",
  "1581578731548-c64695cc6952", // cleaning home — maybe not
  "1558611848-73f7eb4001a1",
  "1604187351574-c75ca79f5807",
  "1611284536264-0c4c0c0c0c0c",
  "1523741543316-beb7fc7023d8", // tree rows — have
  "1591195853828-11db59a44f6b", // rejected fashion
  "1471193945509-9ad0617cdd03",
  "1558618666-fcd25c85cd25",
  "1566576912321-d58ddd7a6088", // rejected toys
  "1542601098-8fc114e148d2",
  "1503596476-1d7f022a4d6e",
  "1574670655206-6b13bf6f267a",
  "1497436072909-60f360e1d4b1",
  "1470114716159-e785dd93c2d7",
  "1481761289552-381112072c12",
  "1444858297081-29131d4b0f5e",
  "1464226184884-fa280b87c399",
  "1518531933037-91b2f5f315cc",
  "1416879595882-3373a0480b5b",
];

mkdirSync(".img-search/thumbs3", { recursive: true });
const unique = [...new Set(IDS)];
for (const id of unique) {
  const url = `https://images.unsplash.com/photo-${id}?w=480&q=65&fm=jpg&fit=crop`;
  try {
    const r = await fetch(url);
    if (!r.ok) {
      console.log("FAIL", id, r.status);
      continue;
    }
    const buf = Buffer.from(await r.arrayBuffer());
    writeFileSync(`.img-search/thumbs3/${id}.jpg`, buf);
    console.log("OK", id, buf.length);
  } catch (e) {
    console.log("ERR", id, e.message);
  }
}
