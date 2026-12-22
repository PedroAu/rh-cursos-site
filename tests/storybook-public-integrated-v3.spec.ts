import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const baseURL = process.env.STORYBOOK_BASE_URL;
const evidence = process.env.PUBLIC_VISUAL_OUTPUT;
const stories = ["courses", "courses-empty", "agenda", "agenda-empty", "detail", "detail-empty", "in-company", "contact", "about", "blog", "blog-empty", "blog-unavailable", "post", "post-empty", "login", "recovery", "password-update", "checkout", "checkout-empty", "confirmation", "confirmation-empty"];
async function open(page: Page, story: string, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(`${baseURL}/iframe.html?id=public-rh-ui-v3--${story}&viewMode=story`);
  await expect(page.locator("#main-content section").first()).toBeVisible();
  await expect(page.locator("#main-content")).not.toBeEmpty();
  if (story === "courses") await expect(page.locator("#main-content")).toContainText("1 curso no catálogo");
  if (story === "agenda") await expect(page.locator("#main-content")).toContainText("1 turma encontrada");
  if (story === "checkout") await expect(page.getByRole("heading", { name: "Enviar pré-inscrição", exact: true })).toBeVisible();
  if (story === "post") await expect(page.getByRole("heading", { level: 1, name: "Checklist de eSocial" })).toBeVisible();
  if (story === "confirmation") await expect(page.getByRole("heading", { level: 1, name: /Sua solicitação está pendente/ })).toBeVisible();
  if (story === "courses" || story === "blog" || story === "about") {
    const tint = page.locator('#main-content [style*="linear-gradient"]').first();
    await expect(tint).toBeVisible();
    expect(await tint.evaluate(el => getComputedStyle(el).backgroundImage)).not.toBe("none");
  }
  if (story.startsWith("blog")) await expect(page.locator("[aria-busy=true]")).toHaveCount(0);
}
async function inspect(page: Page, name: string) {
  if (evidence) { await mkdir(evidence, { recursive: true }); await page.screenshot({ path: join(evidence, `${name}.png`), fullPage: true }); }
  const sizes = await page.evaluate(() => ({ client: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
  expect(sizes.scroll).toBeLessThanOrEqual(sizes.client + 1);
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(results.violations).toEqual([]);
}

test.describe("público integrado RH UI v3 isolado", () => {
  test.skip(!baseURL, "Requires an explicit local Storybook URL.");
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (!["127.0.0.1", "localhost"].includes(url.hostname) || url.pathname.startsWith("/lp/")) return route.abort();
      if (url.pathname.startsWith("/api/")) return route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: "Falha sintética de envio. Tente novamente." }) });
      return route.continue();
    });
    await page.routeWebSocket("**/*", (socket) => socket.close());
  });
  for (const story of stories) for (const width of [375, 768, 1440, 720]) {
    test(`${story} ${width}: Axe, overflow e reflow`, async ({ page }) => { await open(page, story, width); await inspect(page, `${story}-${width}`); });
  }
  for (const width of [375, 1440]) {
    test(`login ${width}: erro e teclado`, async ({ page }) => {
      await open(page, "login", width);
      await page.getByLabel("E-mail", { exact: false }).fill("pessoa@example.test");
      await page.getByLabel("Senha", { exact: false }).fill("SenhaSintetica123!");
      await page.getByRole("button", { name: "Entrar", exact: true }).focus();
      await page.keyboard.press("Enter");
      await expect(page.getByRole("alert")).toBeVisible();
      await expect(page.getByLabel("E-mail", { exact: false })).toHaveValue("pessoa@example.test");
      await inspect(page, `login-error-${width}`);
    });
    test(`recuperação ${width}: erro preserva email`, async ({ page }) => {
      await open(page, "recovery", width);
      await page.getByLabel("E-mail", { exact: false }).fill("pessoa@example.test");
      await page.getByRole("button", { name: "Enviar link de recuperação" }).click();
      await expect(page.getByRole("alert")).toBeVisible();
      await expect(page.getByLabel("E-mail", { exact: false })).toHaveValue("pessoa@example.test");
      await inspect(page, `recovery-error-${width}`);
    });
    test(`senha ${width}: erro e campos`, async ({ page }) => {
      await open(page, "password-update", width);
      await page.getByLabel("Nova senha", { exact: false }).first().fill("SenhaSintetica123!");
      await page.getByLabel("Confirme a nova senha", { exact: false }).fill("SenhaSintetica123!");
      await page.getByRole("button", { name: "Atualizar senha" }).click();
      await expect(page.getByRole("alert")).toBeVisible();
      await inspect(page, `password-error-${width}`);
    });
    test(`contato ${width}: erro de envio mantém conteúdo`, async ({ page }) => {
      await open(page, "contact", width);
      await page.getByLabel("Nome completo", { exact: false }).fill("Pessoa Sintética");
      await page.getByLabel("E-mail", { exact: false }).fill("pessoa@example.test");
      await page.getByLabel("Mensagem", { exact: false }).fill("Solicitação sintética de informações para revisão visual.");
      await page.getByRole("button", { name: "Enviar mensagem" }).click();
      await expect(page.getByRole("alert")).toBeVisible();
      await expect(page.getByLabel("Mensagem", { exact: false })).toHaveValue(/Solicitação sintética/);
      await inspect(page, `contact-error-${width}`);
    });
    test(`checkout ${width}: validação, foco e erro de envio`, async ({ page }) => {
      await open(page, "checkout", width);
      await page.getByRole("button", { name: "Enviar pré-inscrição →" }).click();
      await expect(page.getByLabel("Nome completo", { exact: false })).toBeFocused();
      await inspect(page, `checkout-invalid-${width}`);
      await page.getByLabel("Nome completo", { exact: false }).fill("Pessoa Sintética");
      await page.getByLabel("CPF", { exact: false }).fill("12345678909");
      await page.getByLabel("Telefone", { exact: false }).fill("61999991111");
      await page.getByLabel("E-mail", { exact: false }).fill("pessoa@example.test");
      await page.getByRole("checkbox", { name: "Autorizo o uso dos dados e o contato sobre esta pré-inscrição" }).check();
      await page.getByRole("button", { name: "Enviar pré-inscrição →" }).click();
      await expect(page.getByRole("alert").filter({ hasText: "Falha sintética" })).toBeVisible();
      await expect(page.getByLabel("Nome completo", { exact: false })).toHaveValue("Pessoa Sintética");
      await inspect(page, `checkout-error-${width}`);
    });
    test(`catálogo ${width}: busca por teclado e zero resultados`, async ({ page }) => {
      await open(page, "courses", width);
      await page.getByRole("link", { name: "Pular para o conteúdo" }).focus();
      await page.keyboard.press("Enter");
      await expect(page.locator("#main-content")).toBeFocused();
      const search = page.getByRole("searchbox", { name: /Buscar/i }).first();
      await search.focus(); await search.fill("zzzz-sem-resultado");
      await expect(page.locator("#main-content")).toContainText(/Nenhum curso/i);
      await inspect(page, `courses-no-results-${width}`);
    });
    test(`in-company ${width}: formulário inválido`, async ({ page }) => {
      await open(page, "in-company", width);
      await page.getByRole("button", { name: "Solicitar proposta: enviar formulário" }).click();
      await expect(page.locator('[aria-invalid="true"]').first()).toBeVisible();
      await inspect(page, `in-company-invalid-${width}`);
    });
  }
  for (const width of [375, 768, 1440, 720]) {
    test(`agenda calendário ${width}: teclado, Axe e reflow`, async ({ page }) => {
      await open(page, "agenda", width);
      await page.getByRole("button", { name: "Calendário", exact: true }).focus();
      await page.keyboard.press("Enter");
      await expect(page.getByRole("button", { name: /Próximo mês/ })).toBeVisible();
      await inspect(page, `agenda-calendar-${width}`);
    });
  }
  for (const width of [375, 1440]) {
    test(`newsletter ${width}: erro sintético e preservação`, async ({ page }) => {
      await open(page, "blog", width);
      await page.getByRole("textbox", { name: "Seu nome", exact: true }).fill("Pessoa Sintética");
      await page.getByRole("textbox", { name: "Seu melhor e-mail", exact: true }).fill("pessoa@example.test");
      await page.getByRole("checkbox", { name: "Autorizar contato por e-mail" }).check();
      await page.getByRole("button", { name: "Solicitar recebimento →" }).click();
      await expect(page.getByRole("alert").filter({ hasText: "Falha sintética" })).toBeVisible();
      await expect(page.getByRole("textbox", { name: "Seu melhor e-mail", exact: true })).toHaveValue("pessoa@example.test");
      await inspect(page, `newsletter-error-${width}`);
    });
    test(`proposta modal ${width}: validação, Escape e foco`, async ({ page }) => {
      await open(page, "in-company", width);
      const trigger = page.getByRole("button", { name: "Solicitar orçamento", exact: true });
      await trigger.click();
      const dialog = page.getByRole("dialog"); await expect(dialog).toBeVisible();
      expect(await page.locator('[data-rh-ui-portal-host] > [data-state="open"]:not([role])').evaluate(el => getComputedStyle(el).backgroundColor)).not.toBe("rgba(0, 0, 0, 0)");
      for (let step = 0; step < 16; step++) { await page.keyboard.press("Tab"); expect(await dialog.evaluate(el => el.contains(document.activeElement))).toBe(true); }
      await dialog.getByRole("button", { name: /Enviar solicitação/ }).click();
      await expect(dialog.locator('[aria-invalid="true"]').first()).toBeVisible();
      await inspect(page, `quote-invalid-${width}`);
      await page.keyboard.press("Escape"); await expect(dialog).not.toBeVisible();
      await expect(trigger).toBeFocused();
    });
    test(`in-company ${width}: erro de envio mantém texto`, async ({ page }) => {
      await open(page, "in-company", width);
      await page.getByLabel("Nome completo", { exact: false }).fill("Pessoa Sintética");
      await page.getByLabel("E-mail corporativo", { exact: false }).fill("pessoa@example.test");
      await page.getByLabel("Organização", { exact: false }).fill("Organização sintética");
      await page.getByLabel("Telefone ou WhatsApp", { exact: false }).fill("61999991111");
      await page.getByLabel("Número estimado de participantes", { exact: false }).fill("10");
      await page.getByRole("combobox", { name: /Área de interesse/ }).click();
      await page.getByRole("option").first().click();
      await page.getByRole("button", { name: "Solicitar proposta: enviar formulário" }).click();
      await expect(page.getByRole("alert").filter({ hasText: "Falha sintética" })).toBeVisible();
      await expect(page.getByLabel("Nome completo", { exact: false })).toHaveValue("Pessoa Sintética");
      await inspect(page, `in-company-error-${width}`);
    });
  }

});
