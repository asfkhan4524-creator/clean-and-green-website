export default async function (page, ui) {
  const results = {};
  const routes = [
    ["#contact", ".img-search/qa-contact.png", "Get in touch"],
    ["#gallery", ".img-search/qa-gallery.png", "Moments from community"],
    ["#campaigns", ".img-search/qa-campaigns.png", "Join a movement"],
    ["#about", ".img-search/qa-about.png", "About"],
  ];

  for (const [hash, shot, expect] of routes) {
    await page.goto(`http://localhost:3000/${hash}`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForTimeout(2200);
    const info = await page.evaluate((needle) => {
      const text = document.body.innerText || "";
      const broken = [...document.querySelectorAll("img")]
        .filter((i) => i.complete && i.naturalWidth === 0)
        .map((i) => i.getAttribute("src") || i.src)
        .slice(0, 8);
      return {
        hasText: text.includes(needle),
        broken,
        sample: text.slice(0, 120).replace(/\s+/g, " "),
      };
    }, expect);
    await page.screenshot({ path: shot, fullPage: false });
    results[hash] = info;
  }
  return results;
}
