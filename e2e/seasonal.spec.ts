import { expect, test } from "@playwright/test";

test("the logos and favicon change at Ghana midnight while the default title stays in place", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.clock.install({ time: new Date("2026-12-26T23:58:00Z") });
  await page.goto("/");

  const headerLogo = page.locator("header").getByRole("img", { name: /logo/ });
  const footerLogo = page.locator("footer").getByRole("img", { name: /logo/ });
  const wordmark = page.locator('img[src="/images/titles/lap-docs.svg"]');
  const favicon = page.locator('#lap-favicon');
  await expect(headerLogo).toHaveAttribute("src", /^\/logos\/seasonal\/christmas\.svg(?:\?|$)/);
  await expect(footerLogo).toHaveAttribute("src", /^\/logos\/seasonal\/white\/christmas\.svg(?:\?|$)/);
  await expect(wordmark).toBeVisible();
  await expect(favicon).toHaveAttribute("href", "/logos/seasonal/favicon/christmas.ico");
  await expect(page.locator("#lap-favicon-png")).toHaveAttribute("href", "/logos/seasonal/favicon/christmas.ico");
  await expect(page.locator("#lap-favicon-svg")).toHaveAttribute("href", "/logos/seasonal/christmas.svg");
  const logoBounds = await headerLogo.boundingBox();

  await page.clock.pauseAt(new Date("2026-12-26T23:59:56Z"));
  await page.clock.runFor(4_000);
  await expect(headerLogo).toHaveAttribute("src", /^\/logos\/seasonal\/new-year\.svg(?:\?|$)/);
  await expect(footerLogo).toHaveAttribute("src", /^\/logos\/seasonal\/white\/new-year\.svg(?:\?|$)/);
  await expect(wordmark).toBeVisible();
  await expect(favicon).toHaveAttribute("href", "/logos/seasonal/favicon/new-year.ico");
  expect(await headerLogo.boundingBox()).toEqual(logoBounds);
  expect(errors).toEqual([]);
});

test("dev preview swaps the mobile logo artwork without changing account controls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/account?season=easter");
  const favicon = page.locator('#lap-favicon');
  const logo = page.locator("header").getByRole("img", { name: /logo/ });
  const button = page.getByRole("button", { name: "Sign in", exact: true });
  await expect(favicon).toHaveAttribute("href", "/logos/seasonal/favicon/easter.ico");
  await expect(logo).toHaveAttribute("src", /^\/logos\/seasonal\/easter\.svg(?:\?|$)/);
  await expect.poll(() => logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await expect(button).toBeVisible();
  await expect(button).toHaveCSS("background-image", "none");
  const buttonBox = await button.boundingBox();
  const seasonalColor = await button.evaluate((element) => getComputedStyle(element).color);

  await page.goto("/account?season=none");
  await expect(favicon).toHaveAttribute("href", "/favicon.ico");
  await expect(page.locator("#lap-favicon-png")).toHaveAttribute("href", "/favicon-32x32.png");
  await expect(page.locator("#lap-favicon-svg")).toHaveAttribute("href", "/favicon.svg");
  await expect(logo).not.toHaveAttribute("src", /\/logos\/seasonal\//);
  await expect(button).toHaveCSS("background-image", "none");
  await expect(button).toHaveCSS("color", seasonalColor);
  const neutralBox = await button.boundingBox();
  expect(neutralBox?.width).toBe(buttonBox?.width);
  expect(neutralBox?.height).toBe(buttonBox?.height);
});
