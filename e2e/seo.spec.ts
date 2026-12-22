import { expect, test } from "@playwright/test";

test("homepage SEO metadata and favicon files are served", async ({ page, request }) => {
  const response = await page.goto("/?season=none");
  expect(response?.ok()).toBeTruthy();
  const title = "L.A.P - Docs | Step-by-Step Tech Tutorials and Guides";
  await expect(page).toHaveTitle(title);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", title);
  await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute("content", title);
  await expect(page.locator('meta[name="twitter:site"]')).toHaveAttribute("content", "@LlewellynAdont1");
  await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute("content", "1200");
  await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute("content", "630");
  for (const [url, contentType] of [
    ["/favicon-32x32.png", "image/png"],
    ["/favicon.svg", "image/svg+xml"],
    ["/og-image.png", "image/png"],
  ]) {
    const asset = await request.get(url);
    expect(asset.ok()).toBeTruthy();
    expect(asset.headers()["content-type"]).toContain(contentType);
  }
  await expect(page.locator("#lap-favicon-png")).toHaveAttribute("href", "/favicon-32x32.png");
  await expect(page.locator("#lap-favicon-svg")).toHaveAttribute("href", "/favicon.svg");
  console.log(await page.locator('head title, head meta, head link[rel="icon"], head link[rel="apple-touch-icon"], head link[rel="manifest"], head link[rel="canonical"]').evaluateAll(els => els.map(e=>e.outerHTML).join("\n")));
});
