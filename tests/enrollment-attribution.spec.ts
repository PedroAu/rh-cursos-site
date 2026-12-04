import { expect, test, type Page } from "@playwright/test";

import { publicTestBaselineClasses, publicTestBaselineCourses } from "../src/lib/public-test-baseline";

const course = publicTestBaselineCourses[0]!;
const classId = course.nextClassId!;
const coursePath = `/cursos/${course.slug}`;
const tracking = {
  classId,
  utm_campaign: "D2026-05",
  utm_source: "linkedin",
  utm_medium: "organic_social",
  utm_content: "L01",
};

async function submitFixture(page: Page) {
  let payload: Record<string, unknown> | undefined;
  await page.route("**/api/enrollments", async (route) => {
    payload = route.request().postDataJSON() as Record<string, unknown>;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true, enrollmentId: "qa-attribution-01", classId }),
    });
  });
  await page.getByLabel(/^Nome completo/).fill("Pessoa de teste");
  await page.getByLabel(/^E-mail/).fill("fixture@example.invalid");
  await page.getByLabel(/^Telefone/).fill("61999990000");
  await page.getByLabel(/^CPF/).fill("12345678910");
  await page.getByLabel("Autorizo o uso dos dados e o contato sobre esta pré-inscrição").check();
  await page.getByRole("button", { name: /Enviar pré-inscrição/ }).click();
  await expect(page).toHaveURL(/\/inscricao-confirmada\/?$/);
  await expect(page.getByText("qa-attribution-01", { exact: true })).toBeVisible();
  expect(payload).toBeDefined();
  await test.info().attach("enrollment-payload", { body: JSON.stringify(payload), contentType: "application/json" });
  return payload!;
}

test.describe("origem da pré-inscrição — navegador local com catálogo fixture", () => {
  test.skip(
    process.env.PLAYWRIGHT_TEST_BUILD !== "1" || process.env.NEXT_PUBLIC_PLAYWRIGHT_TEST_BASELINE !== "1",
    "Este contrato usa somente o bundle dedicado de catálogo fixture; a integração real está em checkout.e2e.spec.ts.",
  );

  test.beforeEach(async ({ context, page, baseURL }) => {
    page.on("pageerror", (error) => console.error("QA browser error", error.message));
    page.on("console", (message) => {
      if (message.type() === "error") console.error("QA browser console", message.text());
    });
    await context.addCookies([{ name: "rh_cursos_public_test_baseline", value: "1", url: baseURL! }]);
    await page.addInitScript(() => {
      window.localStorage.setItem("rh_cursos_public_test_baseline", "1");
    });
    // Catálogo e recibo são fixtures. Nenhuma solicitação deste teste sai do servidor local.
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname === "/rest/v1/turma_publica") {
        return route.fulfill({
          contentType: "application/json",
          body: JSON.stringify(publicTestBaselineClasses.map((row) => ({
            id: row.id, curso_id: row.courseId, instrutor_id: row.instructorId,
            data_inicio: row.startDate, data_fim: row.endDate, horario: row.time,
            local: row.location, vagas_total: row.totalSeats, vagas_preenchidas: row.filledSeats,
            vagas_restantes: row.availableSeats, preco_turma: row.price,
            modalidade: row.modality === "Presencial" ? "Presencial" : "Online", status: "Aberta",
          }))),
        });
      }
      const host = url.hostname;
      if (host !== "127.0.0.1" && host !== "localhost") return route.abort();
      return route.continue();
    });
  });

  test("preserva turma, canal e peça no CTA e no payload sem acrescentar campos", async ({ page }) => {
    await page.goto(`${coursePath}?${new URLSearchParams(tracking)}`);
    const cta = page.getByRole("button", { name: "Enviar pré-inscrição", exact: true });
    await expect(cta).toBeVisible();
    await cta.click();
    await expect(page.getByRole("heading", { name: "Enviar pré-inscrição", exact: true })).toBeVisible({ timeout: 15_000 });
    const checkout = new URL(page.url());
    for (const [key, value] of Object.entries(tracking)) expect(checkout.searchParams.get(key)).toBe(value);
    const capturedAt = checkout.searchParams.get("rh_attribution_at");
    expect(capturedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    await expect(page.getByLabel(/utm|campanha|canal de origem|peça/i)).toHaveCount(0);
    const payload = await submitFixture(page);
    expect(payload.attribution).toEqual({ ...tracking, capturedAt });
    expect(payload).not.toHaveProperty("paymentMethod");
  });

  test("mantém a origem no redirecionamento legado checkout=1", async ({ page }) => {
    await page.goto(`${coursePath}?${new URLSearchParams({ ...tracking, checkout: "1" })}`);
    await expect(page).toHaveURL(/\/checkout\?/);
    const checkout = new URL(page.url());
    for (const [key, value] of Object.entries(tracking)) expect(checkout.searchParams.get(key)).toBe(value);
    expect(checkout.searchParams.get("rh_attribution_at")).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    const payload = await submitFixture(page);
    expect(payload.attribution).toMatchObject(tracking);
  });

  test("query ambígua segue com a pré-inscrição normal sem atribuir origem", async ({ page }) => {
    const query = new URLSearchParams(tracking);
    query.append("utm_source", "instagram");
    await page.goto(`${coursePath}/checkout?${query}`);
    await expect(page.getByRole("heading", { name: "Enviar pré-inscrição", exact: true })).toBeVisible();
    const payload = await submitFixture(page);
    expect(payload.classId).toBe(classId);
    expect(payload).not.toHaveProperty("attribution");
  });
});
