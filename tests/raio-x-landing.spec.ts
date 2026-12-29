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

test.describe("acabamento em tela de toque", () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("rhcursos_analytics_consent", "denied"));
    await page.goto("/lp/raio-x-do-esocial/");
    await expect(page.locator(".raiox .site")).toHaveAttribute("data-ready", "true");
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; });
  });

  test("links pequenos respondem em uma faixa de 44 px", async ({ page }) => {
    for (const selector of [".header .brand", ".faq-section .text-link", ".footer .brand", ".footer > div > a"]) {
      const hit = await page.locator(`.raiox ${selector}`).evaluate((element) => {
        element.scrollIntoView({ block: "center" });
        const box = element.getBoundingClientRect();
        const x = box.left + box.width / 2;
        const middle = box.top + box.height / 2;
        return [-21, 21].map((offset) => element.contains(document.elementFromPoint(x, middle + offset)));
      });
      expect(hit, selector).toEqual([true, true]);
    }
  });

  test("o botão encolhe ao toque e não sobe com hover", async ({ page }) => {
    const button = page.locator(".raiox .hero .booking");
    await button.hover();
    await expect(button).toHaveCSS("transform", "none");
    await page.mouse.down();
    await expect(button).toHaveCSS("transform", "matrix(0.96, 0, 0, 0.96, 0, 0)");
    await page.mouse.move(0, 0);
    await page.mouse.up();
  });

  test("título final sem palavras coladas e sem sobra de uma palavra", async ({ page }) => {
    await page.evaluate(() => document.fonts.ready);
    const title = page.locator(".raiox .final-inner h2");
    await expect(title).toHaveText("O próximo fechamento não precisa trazer a mesma dúvida.", { useInnerText: true });
    const lonely = await page.locator(".raiox").evaluate((root) =>
      [...root.querySelectorAll("p")].filter((paragraph) => {
        if (!paragraph.checkVisibility()) return false;
        const lines = new Map<number, number>();
        const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          for (const word of node.textContent!.matchAll(/\S+/g)) {
            const range = document.createRange();
            range.setStart(node, word.index);
            range.setEnd(node, word.index + word[0].length);
            const top = Math.round(range.getBoundingClientRect().top);
            lines.set(top, (lines.get(top) ?? 0) + 1);
          }
        }
        const counts = [...lines.entries()].sort(([a], [b]) => a - b).map(([, count]) => count);
        return counts.length > 1 && counts.at(-1) === 1;
      }).map((paragraph) => paragraph.textContent));
    expect(lonely).toEqual([]);
  });

  test("menu e respostas entram com transição curta, desligada com redução de movimento", async ({ page }) => {
    await page.getByRole("button", { name: "Abrir menu" }).click();
    const menu = page.locator(".raiox .mobile-nav");
    await expect(menu).toHaveCSS("animation-name", "raiox-enter");
    await page.getByRole("button", { name: "Fechar menu" }).click();
    await page.locator(".raiox .faq-item summary").first().click();
    const answer = page.locator(".raiox .faq-item[open] > p").first();
    await expect(answer).toHaveCSS("animation-name", "raiox-enter");
    await page.getByRole("button", { name: "Abrir menu" }).click();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(menu).toHaveCSS("animation-name", "none");
    await expect(answer).toHaveCSS("animation-name", "none");
  });
});

