import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const baseURL = process.env.STORYBOOK_BASE_URL;
const evidence = process.env.PUBLIC_VISUAL_OUTPUT;
const stories = ["student", "instructor", "student-empty", "instructor-empty", "student-unavailable", "instructor-unavailable", "student-expired", "instructor-expired"];

test.describe("portais RH UI v3 — estados isolados", () => {
  test.skip(!baseURL, "Requires an explicit local Storybook URL.");
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (!["127.0.0.1", "localhost"].includes(url.hostname) || url.pathname.startsWith("/lp/")) return route.abort();
      if (url.pathname.startsWith("/api/")) return route.fulfill({ status: 503, contentType: "application/json", body: '{}' });
      return route.continue();
    });
    await page.routeWebSocket("**/*", (socket) => socket.close());
  });
  for (const story of stories) for (const width of [375, 768, 1440, 720]) {
    test(`${story} ${width}: Axe, overflow, estados e teclado`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`${baseURL}/iframe.html?id=portal-authenticated--${story}&viewMode=story`);
      const main = page.getByRole("main"); await expect(main).not.toBeEmpty();
      if (story.includes("unavailable") || story.includes("expired")) {
        await expect(page.getByRole("alert")).toBeVisible();
        await main.focus();
        await page.keyboard.press("Tab");
        await expect(page.getByRole("link", { name: /Entrar novamente|Tentar novamente/ })).toBeFocused();
      } else {
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        if (story.includes("empty")) await expect(main).toContainText(/Nenhuma inscrição encontrada|Nenhuma turma vinculada/);
        else {
          await main.focus();
        await page.keyboard.press("Tab");
          await expect(page.locator('[role="region"][tabindex="0"]').first()).toBeFocused();
          const region = page.locator('[role="region"][tabindex="0"]').first();
          const before = await region.evaluate((el) => el.scrollLeft);
          await page.keyboard.press("ArrowRight");
          if (width <= 768) await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(before);
        }
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      if (evidence) { await mkdir(evidence, { recursive: true }); await page.screenshot({ path: join(evidence, `portal-${story}-${width}.png`), fullPage: true, animations: "disabled" }); }
      const sizes = await page.evaluate(() => ({ client: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
      expect(sizes.scroll).toBeLessThanOrEqual(sizes.client + 1);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(results.violations).toEqual([]);
    });
  }
});
