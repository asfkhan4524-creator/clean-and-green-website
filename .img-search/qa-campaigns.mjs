export default async function (page) {
  await page.waitForTimeout(4000);
  // scroll to see campaign cards
  await page.evaluate(() => window.scrollBy(0, 500));
  await page.waitForTimeout(1500);
  const info = await page.evaluate(() => {
    const text = document.body.innerText || "";
    const imgs = [...document.querySelectorAll("img")].map((i) => i.getAttribute("src") || "");
    const broken = [...document.querySelectorAll("img")]
      .filter((i) => i.complete && i.naturalWidth === 0)
      .map((i) => i.getAttribute("src") || i.src)
      .slice(0, 8);
    return {
      hasHeader: text.includes("Join a movement"),
      hasCards: text.includes("verified activities") || text.includes("joined"),
      bannerImgs: imgs.filter((s) => s.includes("/images/")).slice(0, 8),
      broken,
    };
  });
  await page.screenshot({ path: ".img-search/qa-campaigns2.png", fullPage: false });
  return info;
}
