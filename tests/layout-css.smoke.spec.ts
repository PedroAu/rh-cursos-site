import { expect, test, type Page } from "@playwright/test";

/** Regras de layout que a migração para o Tailwind 4 pode quebrar sem avisar. */

test("o link de pular para o conteúdo aparece ao receber foco", async ({ page }) => {
  await page.goto("/contato");
  const skipLink = page.getByRole("link", { name: "Pular para o conteúdo" });

  await page.keyboard.press("Tab");

  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeInViewport({ ratio: 1 });
});

async function containerWidth(page: Page, className: string) {
  return page.evaluate((classes) => {
    const element = document.createElement("div");
    element.className = classes;
    element.textContent = "x";
    document.body.appendChild(element);
    const { width } = element.getBoundingClientRect();
    element.remove();
    return Math.round(width);
  }, className);
}

test(".container ocupa a largura toda até 1280px e respeita max-w-*", async ({ page }) => {
  await page.goto("/contato");

  for (const [viewport, expected] of [[767, 767], [1023, 1023], [1279, 1279], [1440, 1280]]) {
    await page.setViewportSize({ width: viewport, height: 800 });
    const scrollbar = await page.evaluate(() => window.innerWidth - document.documentElement.clientWidth);
    expect(await containerWidth(page, "container")).toBe(Math.min(expected, viewport - scrollbar));
    expect(await containerWidth(page, "container max-w-2xl")).toBe(672);
  }
});
