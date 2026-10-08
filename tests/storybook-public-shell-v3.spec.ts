import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const storybookBaseURL = process.env.STORYBOOK_BASE_URL;
const storyUrl = `${storybookBaseURL}/iframe.html?id=layout-publiclayout--default&viewMode=story`;

test.describe("public shell v3 Storybook", () => {
  test.skip(!storybookBaseURL, "Execute com `npm run test:storybook:a11y`.");

  for (const viewport of [
    { name: "mobile-375", width: 375, height: 900 },
    { name: "tablet-768", width: 768, height: 1024 },
    { name: "desktop-1440", width: 1440, height: 1000 },
  ]) {
    test(`${viewport.name}: shell sem overflow e sem violação Axe`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(storyUrl, { waitUntil: "networkidle" });
      await expect(page.getByRole("banner")).toBeVisible();
      await expect(page.getByRole("contentinfo")).toBeVisible();

      const overflow = await page.evaluate(() => ({
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1);

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(results.violations).toEqual([]);
    });
  }

  test("skip link foca o conteúdo principal", async ({ page }) => {
    await page.goto(storyUrl, { waitUntil: "networkidle" });
    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "Pular para o conteúdo" });
    await expect(skipLink).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("main")).toBeFocused();
  });

  test("menu móvel fecha por Escape e devolve foco", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await page.goto(storyUrl, { waitUntil: "networkidle" });
    const trigger = page.getByRole("button", { name: "Abrir menu" });
    await trigger.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("shell reflui em zoom de 200%", async ({ page }) => {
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
