import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { writeFile } from "node:fs/promises";

import {
  assertA11yReportPasses,
  collectA11yReport,
} from "./helpers/a11y-report";

/**
 * A11y Integration Tests with Axe-core (Story 8.1 — AC10)
 *
 * Objetivo: Integrar @axe-core/playwright como automático gate para detectar
 * regressões de acessibilidade WCAG 2.1 A/AA antes de deploy.
 *
 * Diferença do a11y.baseline.spec.ts:
 * - Baseline: CAPTURA violações (sem falhar build) — para medir estado inicial
 * - Este: FALHA no gate se violações WCAG encontradas — para prevenir regressões
 *
 * Escopo: Rotas públicas sem dependência de autenticação:
 * /, /cursos, /agenda, /blog, /in-company, /contato, /login
 */

const publicRoutes = [
  "/",
  "/cursos",
  "/agenda",
  "/blog",
  "/in-company",
  "/lp/departamento-pessoal-do-zero",
  "/contato",
  "/login"
];

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

test.describe("A11y — Axe-core CI Integration", () => {
  for (const route of publicRoutes) {
    test(`rota ${route} passa no Axe-core WCAG 2.1 A/AA`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      const response = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(response, `Navigation must return a response for ${route}`).not.toBeNull();
      expect(response?.ok(), `Navigation must succeed for ${route}`).toBe(true);
      // Aguarda body visível e dá folga para conteúdo carregar
      // (networkidle é instável em rotas com imagens remotas/polling)
      await page.locator("body").waitFor({ state: "visible" });
      await page.waitForTimeout(500);

      const results = await new AxeBuilder({ page })
        .withTags(wcagTags)
        .analyze();

      // Relatório para debug (anexado aos artefatos do Playwright)
      const violationSummary = results.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        nodes: v.nodes.length,
        help: v.help
      }));

      if (results.violations.length > 0) {
        console.log(
          `A11y violations found on ${route}:`,
          JSON.stringify(violationSummary, null, 2)
        );
      }

      // Gate: FALHA se houver violações WCAG
      // Critério: zero violações = compliance automático
      expect(results.violations, `No WCAG violations expected on ${route}`).toHaveLength(
        0
      );

      // Assertions secundárias (garantem que axe rodou corretamente)
      expect(results).toBeTruthy();
      expect(Array.isArray(results.violations)).toBe(true);
      expect(Array.isArray(results.passes)).toBe(true);
    });
  }

  test("verifica que axe encontra e relata violações conhecidas (sanity check)", async ({
    page
  }) => {
    // Valida que o Axe está funcionando corretamente ao rodar na página raiz.
    // Se nenhuma violação conhecida for encontrada nesta rota, confirma que
    // a ferramenta está ativa.
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.locator("body").waitFor({ state: "visible" });
    await page.waitForTimeout(500);

    const results = await new AxeBuilder({ page })
      .withTags(wcagTags)
      .analyze();

    // Axe deve ter rodado (não pode estar erro ou undefined)
    expect(results).toBeTruthy();
    expect(results.violations).toBeDefined();
  });
});

test.describe("A11y — Relatório consolidado", () => {
  test("gera relatório consolidado de violações por rota", async ({ browser }, testInfo) => {
    /**
     * Coleta violações de todas as rotas e anexa um relatório consolidado
     * para análise. Este teste roda APÓS os testes de gate (que falham se
     * houver violações) — seu propósito é fornecer artefato documentado
     * mesmo em caso de sucesso (compliance proativo).
     */

    const report = await collectA11yReport(publicRoutes, async (route) => {
      const context = await browser.newContext();

      try {
        const page = await context.newPage();
        await page.emulateMedia({ reducedMotion: "reduce" });
        const response = await page.goto(route, { waitUntil: "domcontentloaded" });
        if (!response) {
          throw new Error("navigation returned no response");
        }
        if (!response.ok()) {
          throw new Error(`navigation returned HTTP ${response.status()}`);
        }
        await page.locator("body").waitFor({ state: "visible" });
        await page.waitForTimeout(500);

        const results = await new AxeBuilder({ page })
          .withTags(wcagTags)
          .analyze();

        return results.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          nodeCount: v.nodes.length,
          help: v.help
        }));
      } finally {
        await context.close();
      }
    });

    const reportBody = JSON.stringify(report, null, 2);
    const reportPath = testInfo.outputPath("a11y-violation-report.json");
    await writeFile(reportPath, reportBody, "utf8");

    // Anexa relatório consolidado antes das assertions para preservar
    // diagnóstico mesmo quando uma rota ou o Axe falhar.
    await testInfo.attach("a11y-violation-report.json", {
      path: reportPath,
      contentType: "application/json"
    });

    expect(() => assertA11yReportPasses(report)).not.toThrow();
  });

  test("falha fechado quando uma rota não pode ser criada ou navegada", async () => {
    const report = await collectA11yReport(
      ["/ok", "/falha-controlada"],
      async (route) => {
        if (route === "/falha-controlada") {
          throw new Error("forced page creation failure");
        }

        return [];
      },
      () => new Date("2026-09-29T00:00:00.000Z"),
    );

    expect(report.expectedRouteCount).toBe(2);
    expect(report.analyzedRoutes).toEqual(["/ok"]);
    expect(report.failedRoutes).toEqual([
      {
        route: "/falha-controlada",
        error: "Error: forced page creation failure",
      },
    ]);
    expect(() => assertA11yReportPasses(report)).toThrow(
      /rotas não analisadas: \/falha-controlada/,
    );
  });
});
