import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const storybookBaseURL = process.env.STORYBOOK_BASE_URL;
const storyUrl = `${storybookBaseURL}/iframe.html?id=public-home--catalog-state&viewMode=story`;

test.describe("home pública v3 no Storybook", () => {
  test.skip(!storybookBaseURL, "Execute com `npm run test:storybook:a11y`.");

  for (const viewport of [
    { name: "mobile-375", width: 375, height: 900 },
    { name: "tablet-768", width: 768, height: 1024 },
    { name: "desktop-1440", width: 1440, height: 1000 }
  ]) {
    test(`${viewport.name}: conteúdo, Axe e overflow`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(storyUrl, { waitUntil: "networkidle" });

      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.getByRole("link", { name: "Ver agenda de cursos", exact: true })).toBeVisible();

      const overflow = await page.evaluate(() => ({
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1);

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(results.violations).toEqual([]);
    });
  }

  test("reflow equivalente a 200%", async ({ page }) => {
    await page.setViewportSize({ width: 720, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(storyUrl, { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const overflow = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1);
  });
});
