import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const sites = {
  WordPress: "http://127.0.0.1:4631/",
  Laravel: "http://127.0.0.1:4630/",
};
const viewport = { width: 390, height: 844 };
const browser = await chromium.launch({ channel: "chrome" });
const result = {
  viewport,
  chrome: browser.version(),
  measured: new Date().toISOString(),
  runs: [],
  median: {},
};
try {
  for (let round = 0; round < 3; round++) {
    const order = Object.keys(sites);
    if (round % 2) order.reverse();
    for (const site of order) {
      const page = await browser.newPage({ viewport });
      await page.addInitScript(() => {
        window.paints = [];
        new PerformanceObserver((list) => {
          window.paints.push(...list.getEntries().map((e) => e.startTime));
        }).observe({ type: "largest-contentful-paint", buffered: true });
      });
      const response = await page.goto(sites[site]);
      if (!response.ok()) throw Error(site + " failed to load");
      if (site === "Laravel")
        await page.locator(".u-scene.active").evaluate((img) => img.decode());
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() => window.paints.length > 0);
      await page.waitForTimeout(1500);
      const metrics = await page.evaluate(() => ({
        ttfbMs: Math.round(
          performance.getEntriesByType("navigation")[0].responseStart,
        ),
        lcpMs: Math.round(window.paints.at(-1)),
      }));
      result.runs.push({ site, ...metrics });
      await page.context().close();
    }
  }
} finally {
  await browser.close();
}
for (const site in sites) {
  const rows = result.runs.filter((v) => v.site === site);
  result.median[site] = Object.fromEntries(
    ["ttfbMs", "lcpMs"].map((key) => [
      key,
      rows.map((v) => v[key]).sort((a, b) => a - b)[1],
    ]),
  );
}
await mkdir(".review", { recursive: true });
await writeFile(".review/measurements.json", JSON.stringify(result, null, 2));
console.log(result);
