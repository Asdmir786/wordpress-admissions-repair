import { test, expect } from "@playwright/test";
test("upload loss on WordPress and recovery on Laravel with matching receipt", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/apply");
  await page.getByRole("link", { name: "Before" }).click();
  await expect(page).toHaveURL(
    (url) =>
      url.port === "4631" &&
      url.pathname.replace(/\/$/, "") === "/apply" &&
      url.searchParams.get("programme") === "BS Computer Science",
  );
  await page.getByText("Test an interruption").click();
  await expect(page.locator("#result")).toHaveClass("error");
  await expect(page.locator("#result")).toContainText(
    "Upload interrupted at 50%",
  );
  await expect(page.locator("progress")).toHaveJSProperty("value", 0);
  await page.getByRole("link", { name: "After", exact: true }).click();
  await expect(page).toHaveURL(/4630\/apply/);
  await page.getByLabel("First choice").selectOption({ label: "BS Economics" });
  await page.getByText("Continue to transcript").click();
  await page.getByText("Test an interruption").click();
  await expect(
    page.getByRole("button", { name: "Resume upload" }),
  ).toBeEnabled();
  await page.reload();
  await expect(page.locator("progress")).toHaveJSProperty("value", 2);
  await page.getByRole("button", { name: "Resume upload" }).click();
  await page.getByRole("button", { name: "Review application" }).click();
  await expect(page.getByText("BS Economics").first()).toBeVisible();
  await page.getByRole("checkbox").check();
  await page.getByText("Submit application", { exact: true }).click();
  await page.getByText("View in staff inbox").waitFor();
  const receipt = await page.evaluate(() =>
    fetch("/api/draft").then((r) => r.json()),
  );
  expect(receipt.reference).toBeTruthy();
  await expect(page.getByText(receipt.reference)).toBeVisible();
  await page.getByText("View in staff inbox").click();
  await expect(page.getByRole("dialog")).toContainText(receipt.reference);
  await expect(page.getByRole("dialog")).toContainText("BS Economics");
  await page.getByLabel("Application status").selectOption("review");
  await page.getByText("Save status").click();
  await expect(page.getByText("Status saved")).toBeVisible();
  await page.getByLabel("Close application").click();
  await page.setViewportSize({ width: 1366, height: 850 });
  await expect(page.locator("button.fm-row")).toHaveCount(13);
  await page.screenshot({ path: ".review/office.png" });
  await page.goto("/apply");
  await expect(page.getByText("In review", { exact: true })).toBeVisible();
});
test("paths, programme finder, search, Urdu navigation and narrow screens", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("h1").waitFor();
  for (const width of [320, 360, 390, 450, 760, 820, 1051, 1180, 1280, 1440]) {
    await page.setViewportSize({ width, height: 820 });
    const over = await page.evaluate(() =>
      [...document.querySelectorAll("body *")]
        .filter(
          (el) =>
            el.getBoundingClientRect().right > innerWidth + 1 &&
            !el.closest(".u-faculties,.u-hero,.u-history,.u-curtain"),
        )
        .map((el) => el.className)
        .slice(0, 6),
    );
    expect
      .soft(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
        width + JSON.stringify(over),
      )
      .toBeLessThanOrEqual(1);
  }
  await page.getByRole("button", { name: "Next campus image" }).click();
  await expect(page.locator("h1")).toContainText("closer look");
  await page.getByLabel("Search programmes").fill("computer");
  await page.locator(".u-results a").first().click();
  await expect(page).toHaveURL(/bs-computer-science/);
  await page.getByRole("link", { name: "Before" }).click();
  await expect(page).toHaveURL(/4631\/bs-computer-science/);
  await page.getByRole("link", { name: "After", exact: true }).click();
  await page.getByRole("button", { name: "اردو" }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await page.setViewportSize({ width: 320, height: 640 });
  expect
    .soft(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    )
    .toBeLessThanOrEqual(1);
  await page.getByRole("button", { name: "English" }).click();
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await page.getByPlaceholder("Search FMCU").fill("tuition");
  await page.locator('dialog a[href="/fees"]').click();
  await expect(page.locator("h1")).toHaveText("Tuition and fees");
});
