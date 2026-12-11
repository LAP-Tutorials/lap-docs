import { expect, test } from "@playwright/test";

test("the header logo, footer logo, and wordmark change at Ghana midnight", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.clock.install({ time: new Date("2026-12-26T23:58:00Z") });
  await page.goto("/");

  const body = page.locator("body");
  const headerLogo = page.locator("header").getByRole("img", { name: /logo/ });
  const footerLogo = page.locator("footer").getByRole("img", { name: /logo/ });
  const wordmark = page.locator(".lap-seasonal-wordmark");
  const titleInk = () => wordmark.evaluate((element) => getComputedStyle(element, "::after").backgroundImage);
  const titleDetail = () => wordmark.evaluate((element) => getComputedStyle(element, "::before").backgroundImage);
  await expect(body).toHaveAttribute("data-lap-season", "christmas");
  await expect(headerLogo).toHaveAttribute("src", /^\/logos\/seasonal\/christmas\.webp(?:\?|$)/);
  await expect(footerLogo).toHaveAttribute("src", /^\/logos\/seasonal\/christmas\.webp(?:\?|$)/);
  await expect.poll(titleInk).toBe("none");
  await expect.poll(titleDetail).toContain("/logos/seasonal/details/christmas.webp");
  const logoBounds = await headerLogo.boundingBox();

  await page.clock.pauseAt(new Date("2026-12-26T23:59:56Z"));
  await page.clock.runFor(4_000);
  await expect(body).toHaveAttribute("data-lap-season", "new-year");
  await expect(headerLogo).toHaveAttribute("src", /^\/logos\/seasonal\/new-year\.webp(?:\?|$)/);
  await expect(footerLogo).toHaveAttribute("src", /^\/logos\/seasonal\/new-year\.webp(?:\?|$)/);
  await expect.poll(titleInk).toBe("none");
  await expect.poll(titleDetail).toContain("/logos/seasonal/details/new-year.webp");
  expect(await headerLogo.boundingBox()).toEqual(logoBounds);
  expect(errors).toEqual([]);
});

test("dev preview swaps the mobile logo artwork without changing account controls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/account?season=easter");
  const body = page.locator("body");
  const logo = page.locator("header").getByRole("img", { name: /logo/ });
  const button = page.getByRole("button", { name: "Sign in", exact: true });
  await expect(body).toHaveAttribute("data-lap-season", "easter");
  await expect(logo).toHaveAttribute("src", /^\/logos\/seasonal\/easter\.webp(?:\?|$)/);
  await expect.poll(() => logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await expect(button).toBeVisible();
  await expect(button).toHaveCSS("background-image", "none");
  const buttonBox = await button.boundingBox();
  const seasonalColor = await button.evaluate((element) => getComputedStyle(element).color);

  await page.goto("/account?season=none");
  await expect(body).not.toHaveAttribute("data-lap-season", /.+/);
  await expect(logo).not.toHaveAttribute("src", /\/logos\/seasonal\//);
  await expect(button).toHaveCSS("background-image", "none");
  await expect(button).toHaveCSS("color", seasonalColor);
  const neutralBox = await button.boundingBox();
  expect(neutralBox?.width).toBe(buttonBox?.width);
  expect(neutralBox?.height).toBe(buttonBox?.height);
});
