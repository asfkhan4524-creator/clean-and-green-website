export default async function (page, ui) {
  await page.waitForTimeout(2500);
  const data = await page.evaluate(() => {
    const text = document.body.innerText || "";
    const broken = [...document.querySelectorAll("img")]
      .filter((i) => i.complete && i.naturalWidth === 0)
      .map((i) => i.src)
      .slice(0, 10);
    return {
      title: document.title,
      brand: text.includes("Clean & Green Malakand"),
      services: text.includes("Environmental action across every front"),
      pillars: text.includes("Three pillars"),
      broken,
      h1: document.querySelector("h1")?.textContent?.slice(0, 100) ?? null,
    };
  });
  await page.screenshot({ path: ".img-search/qa-home.png", fullPage: false });
  return data;
}
