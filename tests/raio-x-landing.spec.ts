import { expect, test } from "@playwright/test";

test("LP funciona com teclado e navegação móvel", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/lp/raio-x-do-esocial/");
  await expect(page.locator(".raiox .site")).toHaveAttribute("data-ready", "true");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Seu eSocial");
  const menu = page.getByRole("button", { name: "Abrir menu" });
  await menu.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Fechar menu" })).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("navigation", { name: "Navegação móvel" }).getByRole("link", { name: "Dúvidas" }).click();
  await expect(page.getByRole("button", { name: "Abrir menu" })).toHaveAttribute("aria-expanded", "false");
  const question = page.locator("summary").first();
  await question.focus();
  await page.keyboard.press("Enter");
  await expect(question.locator(".." )).toHaveAttribute("open", "");
  for (const img of await page.locator(".raiox img").all()) {
    await expect(img).toHaveJSProperty("complete", true);
    expect(await img.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
  }
});

test("navegação da LP não altera a página institucional", async ({ page }) => {
  await page.goto("/lp/raio-x-do-esocial/");
  await page.goto("/consultoria/");
  await expect(page.locator(".raiox")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
