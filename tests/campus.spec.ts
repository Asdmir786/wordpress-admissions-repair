import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import records from "../shared/export.json" with { type: "json" };
import urdu from "../portal/urdu.json" with { type: "json" };

test("the WordPress paths, translated records and both photo libraries match the import", async ({
  request,
  baseURL,
}) => {
  test.setTimeout(180000);
  const oldPhotos = new Set<string>();
  const modernPhotos = new Set<string>();
  for (const row of records.pages) {
    const path = row.slug === "home" ? "/" : "/" + row.slug;
    expect(urdu).toHaveProperty(row.slug);
    const response = await request.get("http://127.0.0.1:4631" + path);
    expect(response.ok(), path).toBeTruthy();
    const html = await response.text();
    expect(html).toContain('href="' + baseURL + path + '"');
    const photos = [...html.matchAll(/src="\/media\/([^"]+.webp)"/g)].map(
      (x) => x[1],
    );
    if (!["staff", "apply"].includes(row.slug))
      expect(photos.length, path).toBeGreaterThan(0);
    for (const image of photos) {
      expect(image, path).toMatch(/^classic-/);
      oldPhotos.add(image);
    }
    modernPhotos.add(row.image);
  }
  for (const photo of oldPhotos) {
    expect(modernPhotos.has(photo)).toBe(false);
    expect(readFileSync("shared/media/" + photo).length).toBeGreaterThan(1000);
  }
  for (const photo of modernPhotos) {
    expect(
      readFileSync("modern/public/media/" + photo).equals(
        readFileSync("shared/media/" + photo),
      ),
    ).toBe(true);
  }
  console.log(
    records.pages.length,
    "paths",
    oldPhotos.size,
    "classic and",
    modernPhotos.size,
    "modern photos",
  );
});

test("college tracks, activities, directions and shelf search", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "College", exact: true }).click();
  await expect(page.locator(".u-results a")).toHaveCount(4);
  await page.getByRole("button", { name: "Next activity" }).click();
  await expect(page.locator(".life-stories a").first()).toHaveAttribute(
    "href",
    "/debating",
  );
  await page.getByRole("button", { name: "Sports grounds" }).click();
  await expect(page.locator(".guide-info a")).toHaveAttribute(
    "href",
    "/sports",
  );
  await page.getByRole("button", { name: "Library", exact: true }).click();
  await page.locator(".guide-info a").click();
  await expect(page.locator(".u-catalogue li")).toHaveCount(12);
  await page.getByLabel("Search reading list").fill("FIC HAM");
  await expect(page.locator(".u-catalogue li")).toHaveCount(1);
  await expect(page.locator(".u-catalogue li")).toContainText("Mohsin Hamid");
  await page.setViewportSize({ width: 320, height: 700 });
  await page.getByRole("button", { name: "اردو" }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});
