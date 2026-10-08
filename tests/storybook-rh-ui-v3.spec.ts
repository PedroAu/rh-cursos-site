import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const storybookBaseURL = process.env.STORYBOOK_BASE_URL;
const storyUrl = `${storybookBaseURL}/iframe.html?id=foundation-rh-ui-v3--states-and-extreme-content&viewMode=story`;
const viewports = [
  { name: "mobile-375", width: 375, height: 900 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "desktop-1440", width: 1440, height: 1000 },
];

test.describe("RH UI v3 Storybook", () => {
  test.skip(!storybookBaseURL, "Execute com `npm run test:storybook:a11y`.");

  for (const viewport of viewports) {
    test(`${viewport.name}: Axe e overflow`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(storyUrl, { waitUntil: "networkidle" });
      await expect(page.locator("[data-rh-foundation-demo]")).toBeVisible();

      const overflow = await page.evaluate(() => ({
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1);

      const results = await new AxeBuilder({ page })
        .include("[data-rh-foundation-demo]")
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(results.violations).toEqual([]);
    });
  }

  test("reflow em zoom de 200%", async ({ page }) => {
    await page.setViewportSize({ width: 640, height: 900 });
    await page.goto(storyUrl, { waitUntil: "networkidle" });
    await page.evaluate(() => {
      document.documentElement.style.zoom = "2";
    });

    const overflow = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1);
  });
});
