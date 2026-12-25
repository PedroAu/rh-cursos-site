import { expect, test } from "@playwright/test";

const route = "/lp/departamento-pessoal-do-zero";
const checkoutPath = "/lp/departamento-pessoal-do-zero/checkout";
const ctaLabel = "Escolher minha turma";

for (const viewport of [
  { name: "mobile", width: 390, height: 844 },
  { name: "desktop", width: 1440, height: 900 },
]) {
  test(`LP Formação em RH: Departamento Pessoal permanece responsiva em ${viewport.name}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    const response = await page.goto(route, { waitUntil: "domcontentloaded" });

    expect(response?.status()).toBeLessThan(400);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Comece no Departamento Pessoal com prática.",
      }),
    ).toBeVisible();

    const ctas = page.getByRole("link", { name: ctaLabel });
    expect(await ctas.count()).toBeGreaterThanOrEqual(3);
    await expect(ctas.first()).toBeVisible();
    await expect(ctas.first()).toHaveAttribute("href", "#turmas");

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
  });
}

for (const path of [checkoutPath, "/cursos/departamento-pessoal-do-zero/checkout"]) {
  test(`formulário fechado em ${path} leva às turmas`, async ({ page }) => {
    await page.goto(path, { waitUntil: "domcontentloaded" });

    await expect(page).toHaveURL(/\/lp\/departamento-pessoal-do-zero\/?#turmas$/);
    await expect(page.getByRole("heading", { name: "Escolha sua data." })).toBeVisible();
    await expect(page.getByLabel("CPF")).toHaveCount(0);
  });
}
