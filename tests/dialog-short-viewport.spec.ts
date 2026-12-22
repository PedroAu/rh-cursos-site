import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * Diálogos em telas baixas ou com zoom: todo o conteúdo precisa ser alcançável
 * rolando. A rolagem é feita com a roda do mouse de propósito, porque
 * `scrollIntoView` também move contêineres com `overflow: hidden`.
 */

async function wheelToEnd(page: Page, dialog: Locator) {
  await dialog.hover();
  await page.mouse.wheel(0, 5_000);
}

test("o menu do celular rola até o último link em 375x500", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 500 });
  await page.goto("/");
  const dialog = page.getByRole("dialog", { name: "Menu principal" });
  await expect(async () => {
    await page.getByRole("button", { name: "Abrir menu" }).click();
    await expect(dialog).toBeVisible({ timeout: 1_000 });
  }).toPass();

  await wheelToEnd(page, dialog);

  await expect(dialog.getByRole("link", { name: "Entrar" })).toBeInViewport({ ratio: 1 });
});

// 320x256 equivale a uma janela de 1280x1024 com 400% de zoom (WCAG 1.4.10).
test("o orçamento In Company rola até o botão de envio em 320x256", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 256 });
  await page.goto("/in-company");
  const dialog = page.getByRole("dialog");
  await expect(async () => {
    await page.getByRole("button", { name: "Solicitar orçamento" }).click();
    await expect(dialog).toBeVisible({ timeout: 1_000 });
  }).toPass();

  await wheelToEnd(page, dialog);

  await expect(dialog.getByRole("button", { name: "Enviar solicitação" })).toBeInViewport({ ratio: 1 });
});
