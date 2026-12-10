import { expect, test } from "@playwright/test";

test("the public header and banner follow the season without changing their layout", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.clock.install({ time: new Date("2026-12-26T23:58:00Z") });
  await page.goto("/");

  const body = page.locator("body");
  const logo = page.locator(".lap-seasonal-logo-mark");
  const banner = page.locator(".lap-seasonal-banner-mark");
  await expect(body).toHaveAttribute("data-lap-season", "christmas");
  await expect(logo).toBeVisible();
  await expect(banner).toBeVisible();
  await expect(logo.locator('[data-season-mark="christmas"]')).toBeVisible();
  await expect(banner).toHaveAttribute("aria-hidden", "true");

  await page.clock.pauseAt(new Date("2026-12-26T23:59:56Z"));
  await page.clock.runFor(4_000);
  await expect(body).toHaveAttribute("data-lap-season", "new-year");
  await expect(logo.locator('[data-season-mark="new-year"]')).toBeVisible();
  await expect(logo.locator('[data-season-mark="christmas"]')).toBeHidden();
  expect(errors).toEqual([]);
});

test("dev preview is subtle on mobile and can show the unchanged neutral layout", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/account?season=easter");
  const body = page.locator("body");
  const logo = page.locator(".lap-seasonal-logo-mark");
  const button = page.getByRole("button", { name: "Sign in", exact: true });
  await expect(body).toHaveAttribute("data-lap-season", "easter");
  await expect(logo.locator('[data-season-mark="easter"]')).toBeVisible();
  await expect(button).toBeVisible();
  const buttonBox = await button.boundingBox();
  const seasonalColor = await button.evaluate((element) => getComputedStyle(element).color);
  await expect(button).toHaveCSS("background-image", /linear-gradient/);

  await page.goto("/account?season=none");
  await expect(body).not.toHaveAttribute("data-lap-season", /.+/);
  await expect(logo).toBeHidden();
  await expect(button).toHaveCSS("background-image", "none");
  await expect(button).toHaveCSS("color", seasonalColor);
  const neutralBox = await button.boundingBox();
  expect(neutralBox?.width).toBe(buttonBox?.width);
  expect(neutralBox?.height).toBe(buttonBox?.height);
});
