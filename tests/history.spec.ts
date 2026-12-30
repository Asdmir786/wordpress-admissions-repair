import { expect, test } from "@playwright/test";

test("history follows the scroll and the date buttons work without motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const track = page.locator(".history-track");
  await expect(track).toHaveAttribute("data-scroll", "");
  const years = track.locator("button");
  for (const i of [0, 1, 2, 0]) {
    await track.evaluate((rail, index) => {
      const range =
        rail.offsetHeight -
        (rail.firstElementChild as HTMLElement).offsetHeight;
      window.scrollBy(
        0,
        rail.getBoundingClientRect().top + (range * index) / 2,
      );
    }, i);
    await expect(years.nth(i)).toHaveAttribute("aria-pressed", "true");
    await track
      .locator("img.selected")
      .evaluate((photo: HTMLImageElement) => photo.decode());
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(track).not.toHaveAttribute("data-scroll", "");
  await years.last().click();
  await expect(
    track.getByRole("link", { name: "Explore the book fair" }),
  ).toBeVisible();
  await expect(track.locator("[data-current=true] strong")).toHaveText("2026");
});
