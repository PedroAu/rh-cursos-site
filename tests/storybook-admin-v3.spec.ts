import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const baseURL = process.env.STORYBOOK_BASE_URL;
const evidence = process.env.ADMIN_VISUAL_OUTPUT;
const stories = ["dashboard", "dashboard-empty", "courses", "classes", "students", "instructors", "leads", "enrollments", "resource-empty", "blog", "blog-empty", "blog-editor", "pages", "settings", "process"];
const viewports = [375, 768, 1440, 720];

async function inspect(page: Page, name: string) {
  if (evidence) {
    await mkdir(evidence, { recursive: true });
    await page.screenshot({ path: join(evidence, `${name}.png`), fullPage: true });
  }
  const geometry = await page.evaluate(() => ({ client: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
  expect(geometry.scroll).toBeLessThanOrEqual(geometry.client + 1);
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(results.violations).toEqual([]);
}

test.describe("admin RH UI v3 — revisão integrada isolada", () => {
  test.skip(!baseURL, "Requires an explicit local Storybook URL.");
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (!["127.0.0.1", "localhost"].includes(url.hostname)) return route.abort();
      if (url.pathname.startsWith("/api/")) return route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: "Falha sintética da revisão" }) });
      return route.continue();
    });
    await page.routeWebSocket("**/*", (socket) => socket.close());
  });

  for (const story of stories) {
    for (const width of viewports) {
      test(`${story} ${width === 720 ? "reflow-200" : width}: Axe e overflow`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`${baseURL}/iframe.html?id=admin-rh-ui-v3--${story}&viewMode=story`);
        await expect(page.locator("#conteudo-principal h1")).toBeVisible();
        await inspect(page, `${story}-${width}`);
      });
    }
  }

  for (const width of [375, 1440]) {
    test(`curso ${width}: formulário inválido e retorno de foco`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`${baseURL}/iframe.html?id=admin-rh-ui-v3--courses&viewMode=story`);
      const trigger = page.getByRole("button", { name: /Adicionar curso|Novo curso|Novo cadastro/i }).first();
      await trigger.click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      const scrim = page.locator('[data-rh-ui-portal-host] > [data-state="open"]:not([role])');
      expect(await scrim.evaluate((element) => getComputedStyle(element).backgroundColor)).not.toBe("rgba(0, 0, 0, 0)");
      await dialog.getByRole("button", { name: "Criar registro", exact: true }).click();
      await expect(dialog.locator('[aria-invalid="true"]').first()).toBeVisible();
      await inspect(page, `courses-invalid-${width}`);
      await page.keyboard.press("Escape");
      await expect(dialog).not.toBeVisible();
      await expect(trigger).toBeFocused();
    });

    test(`lead ${width}: erro da linha do tempo`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`${baseURL}/iframe.html?id=admin-rh-ui-v3--leads&viewMode=story`);
      await page.getByRole("button", { name: /Ver detalhes do item/ }).first().click();
      await expect(page.getByRole("heading", { name: "Linha do tempo" })).toBeVisible();
      await expect(page.getByText(/Não foi possível carregar/)).toBeVisible();
      await inspect(page, `lead-timeline-error-${width}`);
    });
  }

  test("shell 375: drawer, foco e fechamento por Escape", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await page.goto(`${baseURL}/iframe.html?id=admin-rh-ui-v3--dashboard&viewMode=story`);
    const trigger = page.getByRole("button", { name: "Alternar navegação" });
    await trigger.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    const close = page.getByRole("button", { name: "Fechar navegação" });
    const closeRect = await close.boundingBox();
    expect(closeRect?.width).toBeGreaterThanOrEqual(44);
    expect(closeRect?.height).toBeGreaterThanOrEqual(44);
    await inspect(page, "admin-drawer-375");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).not.toBeVisible();
    await expect(trigger).toBeFocused();
  });

  for (const width of [375, 768, 1440]) {
    test(`blog ${width}: editor visual e falha preservam o texto`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      page.on("dialog", (dialog) => dialog.accept());
      await page.goto(`${baseURL}/iframe.html?id=admin-rh-ui-v3--blog-editor&viewMode=story`);
      await page.getByRole("button", { name: "Converter para editor visual", exact: true }).click();
      await expect(page.getByRole("textbox", { name: "Conteúdo", exact: true })).toBeVisible();
      const title = page.getByRole("textbox", { name: "Título", exact: true });
      await title.fill("Título sintético preservado após falha");
      await page.getByRole("button", { name: "Salvar", exact: true }).click();
      await expect(page.getByRole("alert")).toBeVisible();
      await expect(page.getByRole("button", { name: "Tentar salvar novamente", exact: true })).toBeVisible();
      await expect(title).toHaveValue("Título sintético preservado após falha");
      await inspect(page, `blog-editor-error-${width}`);
    });
  }
});
