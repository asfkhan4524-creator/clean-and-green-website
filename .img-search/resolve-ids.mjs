const SLUGS = [
  "FoG7PKNYjpM", // colored trash bins
  "VnRosZHxy74", // green bottles on trash can - maybe reject alcohol
  "PkkT4fOlh94", // street cleaner yellow vest
  "QcspDebRXyg", // common recycling image
  "iIvIK3WyNYU", // trees planted hands
  "LqaVDt9-KD8", // recycle symbol hands
  "g39p1kDjvSY", // garbage truck sometimes
  "nF8XMC7plr8", // green park
  "5QgIuuBxKwM", // planting
  "iphYw_q8h8Q", // recycling
];

for (const slug of SLUGS) {
  const url = `https://unsplash.com/photos/${slug}`;
  try {
    const r = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; GCMAssetBot/1.0)" },
      redirect: "follow",
    });
    const html = await r.text();
    const m =
      html.match(/images\.unsplash\.com\/photo-([0-9]+-[a-zA-Z0-9]+)/) ||
      html.match(/photo-([0-9]{10,}-[a-zA-Z0-9]+)/);
    const title = (html.match(/<title>([^<]+)<\/title>/i) || [])[1] || "";
    console.log(slug, r.status, m?.[1] || "NO_ID", title.slice(0, 80));
  } catch (e) {
    console.log(slug, "ERR", e.message);
  }
}
