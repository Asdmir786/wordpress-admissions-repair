import { test, expect } from "@playwright/test";

test("day banner links, keyboard navigation, and small screen stories", async ({
  page,
}) => {
  await page.goto("/");
  const slides = page.locator(".u-chapters button");
  const paths = [
    "programmes",
    "clean-air",
    "campus-life",
    "debating",
    "sports",
    "open-day",
  ];
  await expect(slides).toHaveCount(paths.length);
  for (const [i, slug] of paths.entries()) {
    await slides.nth(i).click();
    await expect(slides.nth(i)).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".u-paths a").first()).toHaveAttribute(
      "href",
      "/" + slug,
    );
    await page
      .locator(".u-hero img.active")
      .evaluate((img: HTMLImageElement) => img.decode());
  }
  await slides.last().press("ArrowRight");
  await expect(slides.first()).toBeFocused();
  await page.setViewportSize({ width: 360, height: 800 });
  for (const label of ["Sports", "Societies"]) {
    const control = page
      .locator(".u-chapters")
      .getByRole("button", { name: label });
    await expect(control.locator("span")).toBeVisible();
    await control.click();
    await expect(page.locator(".day-caption")).toBeVisible();
  }
  await page.getByRole("button", { name: "اردو" }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await slides.nth(3).press("ArrowLeft");
  await expect(slides.nth(4)).toBeFocused();
  await expect(page.locator(".u-paths a").first()).toHaveAttribute(
    "href",
    "/sports",
  );
});
