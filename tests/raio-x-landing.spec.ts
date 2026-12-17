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

test("atalho não encobre dúvidas e reaparece ao sair da seção", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => localStorage.setItem("rhcursos_analytics_consent", "denied"));
  await page.goto("/lp/raio-x-do-esocial/");
  const shortcut = page.locator(".raiox .floating-whatsapp");
  const faq = page.locator("#duvidas");
  await expect(shortcut).toBeVisible();
  await faq.scrollIntoViewIfNeeded();
  await expect(shortcut).toBeHidden();
  await expect(faq.locator("summary").first()).toBeVisible();
  await page.locator("#inicio").scrollIntoViewIfNeeded();
  await expect(shortcut).toBeVisible();
});

test("atalho WhatsApp respeita aviso e preferências de métricas no celular", async ({ page }) => {
  // The server must be started with NEXT_PUBLIC_GA_MEASUREMENT_ID for this integration test.
  test.skip(!process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID, "Requer GA habilitado no servidor de teste");
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/lp/raio-x-do-esocial/");
  const shortcut = page.locator(".raiox .floating-whatsapp");
  const notice = page.getByRole("complementary", { name: "Preferências de privacidade" });
  const preferences = page.getByRole("button", { name: "Preferências de métricas" });
  await expect(notice).toBeVisible();
  await expect(shortcut).toBeHidden();
  await page.getByRole("button", { name: "Recusar" }).click();
  await expect(shortcut).toBeVisible();
  await expect(preferences).toBeVisible();
  const shortcutBox = await shortcut.boundingBox();
  const preferencesBox = await preferences.boundingBox();
  expect(shortcutBox).not.toBeNull();
  expect(preferencesBox).not.toBeNull();
  expect(shortcutBox!.y + shortcutBox!.height).toBeLessThanOrEqual(preferencesBox!.y);
  await preferences.click();
  await expect(notice).toBeVisible();
  await expect(shortcut).toBeHidden();
  await page.getByRole("button", { name: "Recusar" }).click();
  await expect(shortcut).toBeVisible();
});
