import { test, expect } from "@playwright/test";

test("switching editions carries the selected programme in both directions", async ({
  page,
}) => {
  await page.goto("/bs-economics");
  await page.locator(".u-title .u-btn").click();
  const programme = page.getByLabel("First choice");
  await expect(programme).toHaveValue("BS Economics");
  await expect(page.locator('.u-compare [aria-current="true"]')).toHaveText(
    "After",
  );
  await expect(page.locator(".u-compare a")).toHaveCount(1);
  await page.locator("a[data-other]").click();
  await expect(page).toHaveURL(/4631\/apply\/?\?programme=BS%20Economics/);
  await expect(programme).toHaveValue("BS Economics");
  await programme.selectOption("BBA");
  await page.locator(".comparison a").click();
  await expect(page).toHaveURL(/4630\/apply\?programme=BBA/);
  await expect(programme).toHaveValue("BBA");
  await programme.selectOption("BS Economics");
  await page.locator("a[data-other]").click();
  await expect(page).toHaveURL(/4631\/apply\/?\?programme=BS%20Economics/);
  await expect(programme).toHaveValue("BS Economics");
});

test("compact menu follows its trigger and Escape restores focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Menu", exact: true });
  await menu.press("Enter");
  await page.keyboard.press("Tab");
  await expect(
    page.locator("#primary-navigation button").first(),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.locator(".u-drop a").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await menu.press("Enter");
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(menu).toBeHidden();
  await expect(page.locator("#primary-navigation")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("#primary-navigation")).toBeHidden();
});

test("failed chapter photo falls back and retries when revisited", async ({
  page,
}) => {
  const pattern = "**/media/day-air.webp";
  await page.route(pattern, (r) => r.abort("failed"));
  await page.goto("/");
  const research = page.locator('.u-chapters [aria-label="Research"]');
  const active = page.locator(".u-scene.active");
  await research.click();
  await expect(active).toHaveAttribute("src", "/media/campus.webp");
  await expect
    .poll(() => active.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
  await page.unroute(pattern);
  await page.locator('.u-chapters [aria-label="Sports"]').click();
  await research.click();
  await expect(active).toHaveAttribute("src", "/media/day-air.webp");
  await expect
    .poll(() => active.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
});

test("same-origin navigation animates even with late stylesheets", async ({
  page,
}) => {
  await page.route("**/build/assets/*.css", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    await route.continue();
  });
  await page.addInitScript(() => {
    window.addEventListener("pagereveal", (event) => {
      const transition = (event as Event & { viewTransition?: ViewTransition })
        .viewTransition;
      if (transition)
        transition.ready.then(
          () => {
            document.documentElement.dataset.transitionTest =
              document.querySelector("h1") ? "rendered" : "empty";
          },
          () => {
            document.documentElement.dataset.transitionTest = "aborted";
          },
        );
    });
  });
  await page.goto("/");
  await page.locator(".u-paths a").first().click();
  await expect(page).toHaveURL(/\/programmes$/);
  await expect(page.locator("html")).toHaveAttribute(
    "data-transition-test",
    "rendered",
  );
});
