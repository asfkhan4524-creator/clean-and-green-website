import { mkdirSync, writeFileSync } from "fs";

const IDS = [
  "1591195853828-11db59a44f6b", // cleanup candidate from prior map
  "1530587191325-3db32d826c18", // plastic bottles / litter
  "1611284446314-60a58ac0deb3", // plastic recycling bottles
  "1441974231531-c6227db76b6e", // sunlit forest path / park
  "1558618666-fcd25c85f82e", // green recycling symbols (verify)
  "1625246333195-78d9c38ad449", // people planting trees
  "1574482620811-1aa16ffe3c82", // waste collection / truck
  "1488522349755-e424c5a5b0b2", // volunteers / education
  "1566576912321-d58ddd7a6088", // recycling centre
  "1471193945509-9ad0617cdd03", // community gardening
  "1618477461853-cf6ed80faba5", // beach/street cleanup volunteers
  "1528328875324-8a1c7e502042", // green city park
  "1542601098-8fc114e148d2", // hands planting
  "1604187351923-2a9b21b4b0c0", // recycling (verify)
  "1595278069441-2a64c63b0d86", // garbage truck
];

mkdirSync(".img-search/thumbs2", { recursive: true });

for (const id of IDS) {
  const url = `https://images.unsplash.com/photo-${id}?w=640&q=70&fm=jpg&fit=crop`;
  try {
    const r = await fetch(url);
    console.log(id, r.status, r.headers.get("content-type"));
    if (!r.ok) continue;
    const buf = Buffer.from(await r.arrayBuffer());
    writeFileSync(`.img-search/thumbs2/${id}.jpg`, buf);
  } catch (e) {
    console.log(id, "ERR", e.message);
  }
}
console.log("done");
