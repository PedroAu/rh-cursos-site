import { randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";

import { expect, test } from "@playwright/test";

import {
  assertSafeWritableIntegrationEnv,
  createServiceRoleClient,
  loginWithSsrSession,
} from "./helpers/integration-env";

const dealId = randomUUID();
const activityId = randomUUID();
const leadId = `e2e-crm-${randomUUID()}`;
const dealTitle = `Oportunidade E2E ${dealId.slice(0, 8)}`;
const updatedTitle = `${dealTitle} revisada`;
const activityTitle = `Retorno E2E ${activityId.slice(0, 8)}`;

async function sameOriginJson(
  page: import("@playwright/test").Page,
  path: string,
  method: "POST" | "PATCH",
  body: Record<string, unknown>
) {
  return page.evaluate(async ({ path, method, body }) => {
    const response = await fetch(path, {
      method,
      credentials: "same-origin",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    return {
      status: response.status,
      text: await response.text(),
    };
  }, { path, method, body });
}

async function cleanupDatabaseFixture() {
  // Audit events are intentionally immutable on hosted projects, including
  // for service_role. Remote E2E records use fresh UUIDs and remain as
  // isolated synthetic evidence; only the local disposable database is reset.
  if (process.env.E2E_LOCAL_SUPABASE !== "1") return;

  const result = spawnSync(
    "docker",
    ["exec", "-i", "supabase_db_site-rh-cursos", "psql", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1"],
    {
      input: `
        begin;
        set local session_replication_role = replica;
        delete from public.crm_deal_events where deal_id = '${dealId}';
        delete from public.crm_activities where deal_id = '${dealId}';
        delete from public.crm_deals where id = '${dealId}';
        delete from public.lead where id = '${leadId}';
        commit;
      `,
      encoding: "utf8",
      timeout: 15_000,
    }
  );

  if (result.status !== 0) {
    throw new Error(result.stderr || "Falha ao limpar a fixture local do CRM.");
  }
}

test.describe.serial("CRM com SSR, API e Supabase reais", () => {
  test.describe.configure({ timeout: 90_000 });

  test.beforeAll(async () => {
    assertSafeWritableIntegrationEnv();
    await cleanupDatabaseFixture();
    const { error } = await createServiceRoleClient().from("lead").insert({
      id: leadId,
      nome: "Contato CRM E2E",
      email: `${leadId}@rhcursos.test`,
      tipo: "Curso",
      status_crm: "Novo",
    });
    if (error) throw error;
  });

  test.afterAll(async () => {
    await cleanupDatabaseFixture();
  });

  test("persiste oportunidade, atividade, conflito e histórico antes de renderizar a UI", async ({
    context,
    page,
    baseURL,
  }) => {
    const origin = baseURL ?? "http://127.0.0.1:3100";
    await loginWithSsrSession({
      baseURL: origin,
      context,
      role: "admin",
      email: "crm-contract@rhcursos.test",
      name: "Admin CRM E2E",
    });

    const initial = await context.request.get("/api/admin/crm?offset=0&limit=200");
    expect(initial.status()).toBe(200);
    expect(initial.headers()["cache-control"]).toContain("no-store");

    await page.goto("/admin/crm");
    await expect(page.getByRole("heading", { name: "CRM comercial" })).toBeVisible();

    const created = await sameOriginJson(page, "/api/admin/crm/deals", "POST", {
        id: dealId,
        lead_id: leadId,
        title: dealTitle,
        pipeline: "course",
        stage: "qualification",
        amount_cents: 125_050,
        probability: 40,
        owner_id: null,
        expected_close: "2099-11-30",
        lost_reason: null,
    });
    expect(created.status, created.text).toBe(201);
    expect(JSON.parse(created.text).data.deal).toMatchObject({ id: dealId, version: 1 });

    const activity = await sameOriginJson(page, "/api/admin/crm/activities", "POST", {
        id: activityId,
        deal_id: dealId,
        kind: "task",
        title: activityTitle,
        notes: "Registro manual criado pelo ensaio local.",
        due_at: "2099-11-20T15:00:00-03:00",
    });
    expect(activity.status, activity.text).toBe(201);
    expect(JSON.parse(activity.text).data.activity).toMatchObject({
      id: activityId,
      deal_id: dealId,
      completed_at: null,
    });

    const updated = await sameOriginJson(page, `/api/admin/crm/deals/${dealId}`, "PATCH", {
      version: 1,
      title: updatedTitle,
      stage: "proposal",
      probability: 60,
    });
    expect(updated.status, updated.text).toBe(200);
    expect(JSON.parse(updated.text).data.deal).toMatchObject({
      id: dealId,
      title: updatedTitle,
      stage: "proposal",
      version: 2,
    });

    const stale = await sameOriginJson(page, `/api/admin/crm/deals/${dealId}`, "PATCH", {
      version: 1,
      title: "Sobrescrita obsoleta",
    });
    expect(stale.status, stale.text).toBe(409);

    const completed = await sameOriginJson(page, `/api/admin/crm/activities/${activityId}`, "PATCH", {
      completed: true,
    });
    expect(completed.status, completed.text).toBe(200);
    expect(JSON.parse(completed.text).data.activity.completed_at).toBeTruthy();

    const history = await context.request.get(
      `/api/admin/crm/deals/${dealId}?offset=0&limit=200`
    );
    expect(history.status()).toBe(200);
    const historyPayload = await history.json();
    expect(historyPayload.count).toBeGreaterThanOrEqual(4);
    expect(historyPayload.data.events.map((event: { event_type: string }) => event.event_type))
      .toEqual(expect.arrayContaining([
        "deal_created",
        "stage_changed",
        "activity_created",
        "activity_completed",
      ]));

    await page.getByRole("button", { name: "Atualizar CRM" }).click();
    await expect(page.getByRole("button", { name: updatedTitle })).toBeVisible();
    await page.getByRole("tab", { name: "Atividades" }).click();
    await page.getByLabel("Exibir atividades").selectOption("all");
    await expect(page.getByText(activityTitle, { exact: true })).toBeVisible();

    await page.reload();
    await expect(page.getByRole("button", { name: updatedTitle })).toBeVisible();
  });
});
