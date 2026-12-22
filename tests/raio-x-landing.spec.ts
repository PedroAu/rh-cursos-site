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
  const semBotao = page.locator(".raiox .specialist-section");
  await semBotao.evaluate((element) => element.scrollIntoView());
  await expect(shortcut).toBeVisible();
  await faq.evaluate((element) => element.scrollIntoView());
  await expect(shortcut).toBeHidden();
  await expect(faq.locator("summary").first()).toBeVisible();
  await semBotao.evaluate((element) => element.scrollIntoView());
  await expect(shortcut).toBeVisible();
});

test("no celular, o atalho some enquanto há um botão de WhatsApp na tela", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.addInitScript(() => localStorage.setItem("rhcursos_analytics_consent", "denied"));
  await page.goto("/lp/raio-x-do-esocial/");
  const shortcut = page.locator(".raiox .floating-whatsapp");
  await expect(page.locator(".raiox .site")).toHaveAttribute("data-ready", "true");
  await expect(page.locator(".raiox .hero .booking")).toBeInViewport();
  await expect(shortcut).toBeHidden();
  await page.locator(".raiox .origin-section").evaluate((element) => element.scrollIntoView());
  await expect(shortcut).toBeVisible();
  await page.locator(".raiox .footer").evaluate((element) => element.scrollIntoView());
  await expect(shortcut).toBeHidden();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator("#inicio").evaluate((element) => element.scrollIntoView());
  await expect(shortcut).toBeVisible();
});

test("preferências de métricas ficam no rodapé no celular", async ({ page }) => {
  // The server must be started with NEXT_PUBLIC_GA_MEASUREMENT_ID for this integration test.
  test.skip(!process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID, "Requer GA habilitado no servidor de teste");
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/lp/raio-x-do-esocial/");
  const shortcut = page.locator(".raiox .floating-whatsapp");
  const notice = page.getByRole("complementary", { name: "Preferências de privacidade" });
  const floating = page.locator("[data-analytics-preferences]");
  const preferences = page.locator(".raiox .footer-preferences");
  const semBotao = page.locator(".raiox .origin-section");
  await expect(notice).toBeVisible();
  await expect(shortcut).toBeHidden();
  await page.getByRole("button", { name: "Recusar" }).click();
  await expect(floating).toBeHidden();
  await semBotao.evaluate((element) => element.scrollIntoView());
  await expect(shortcut).toBeVisible();
  await preferences.click();
  await expect(notice).toBeVisible();
  await expect(notice).toBeFocused();
  await expect(shortcut).toBeHidden();
  await page.getByRole("button", { name: "Recusar" }).click();
  await expect(preferences).toBeFocused();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(floating).toBeVisible();
  await expect(preferences).toBeHidden();
  await floating.press("Enter");
  await expect(notice).toBeFocused();
  await page.getByRole("button", { name: "Recusar" }).press("Enter");
  await expect(floating).toBeFocused();
});

test("faixa de público e legenda respeitam os limites em cada largura", async ({ page }) => {
  await page.goto("/lp/raio-x-do-esocial/");
  for (const width of [320, 390, 768, 1000, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const layout = await page.evaluate(() => {
      const viewport = document.documentElement.clientWidth;
      const strip = [...document.querySelectorAll(".raiox .audience-strip > *")].map((item) => item.getBoundingClientRect());
      const image = document.querySelector(".raiox .exam-image img") as HTMLImageElement;
      const caption = document.querySelector(".raiox .image-caption") as HTMLElement;
      return {
        overflow: document.documentElement.scrollWidth - viewport,
        stripGap: Math.min(...strip.map((box) => Math.min(box.left, viewport - box.right))),
        captionBelowImage: caption.offsetTop >= image.offsetTop + image.offsetHeight,
        captionRight: caption.offsetLeft + caption.offsetWidth,
        imageWidth: image.offsetWidth
      };
    });
    expect(layout.overflow, `rolagem horizontal em ${width}px`).toBeLessThanOrEqual(0);
    expect(layout.stripGap, `margem da faixa em ${width}px`).toBeGreaterThanOrEqual(18);
    // A folha ocupa a imagem a partir de cerca de 40% da largura.
    expect(layout.captionBelowImage || layout.captionRight <= layout.imageWidth * 0.4, `legenda em ${width}px`).toBe(true);
  }
});

test("foco, tamanho mínimo de texto e quebra móvel seguem os limites da LP", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => localStorage.setItem("rhcursos_analytics_consent", "denied"));
  await page.goto("/lp/raio-x-do-esocial/");
  await expect(page.locator(".raiox .desktop-break")).toBeHidden();
  const smallest = await page.locator(".raiox").evaluate((root) => Math.min(
    ...[...root.querySelectorAll("*")]
      .filter((element) => element.getClientRects().length > 0 && [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim()))
      .map((element) => parseFloat(getComputedStyle(element).fontSize))
  ));
  expect(smallest).toBeGreaterThanOrEqual(12);

  await page.keyboard.press("Tab");
  for (const [selector, token] of [
    [".hero .booking", "--primary"],
    [".final-section .booking", "--gold"],
    [".floating-whatsapp", "--navy"]
  ]) {
    const target = page.locator(`.raiox ${selector}`);
    // No celular o atalho só existe numa tela sem outro botão de WhatsApp.
    if (selector === ".floating-whatsapp") {
      await page.locator(".raiox .origin-section").evaluate((element) => element.scrollIntoView());
      await expect(target).toBeVisible();
    }
    await target.focus();
    const colors = await target.evaluate((element, name) => {
      const probe = document.createElement("span");
      probe.style.color = `var(${name})`;
      element.append(probe);
      const expected = getComputedStyle(probe).color;
      probe.remove();
      const style = getComputedStyle(element);
      return { expected, actual: style.outlineColor, outline: style.outlineStyle };
    }, token);
    expect(colors.outline, selector).toBe("solid");
    expect(colors.actual, selector).toBe(colors.expected);
  }
});
