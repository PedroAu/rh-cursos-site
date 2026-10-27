import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";

import {
  cleanupPortalFixtures,
  ensurePortalFixtures,
  getIntegrationEnv,
  loginWithSsrSession,
} from "./helpers/integration-env";

test.describe.serial("portais SSR com dados reais e isolamento RLS", () => {
  let fixtures: Awaited<ReturnType<typeof ensurePortalFixtures>>;

  test.beforeAll(async () => {
    fixtures = await ensurePortalFixtures();
  });

  test.afterAll(async () => {
    await cleanupPortalFixtures();
  });

  test("aluno vê somente o próprio perfil e inscrição após navegação direta e reload", async ({ page, context, baseURL }) => {
    const origin = baseURL ?? "http://127.0.0.1:3100";
    await loginWithSsrSession({
      baseURL: origin,
      context,
      role: "student",
      email: fixtures.credentials.studentA.email,
      name: fixtures.fixture.studentA.name,
    });

    await page.goto("/aluno");
    await expect(page.getByRole("heading", { name: "Portal do aluno" })).toBeVisible();
    await expect(page.getByRole("heading", { name: fixtures.fixture.studentA.name })).toBeVisible();
    await expect(page.getByText(fixtures.fixture.courseA.title)).toBeVisible();
    await expect(page.getByText(fixtures.fixture.courseB.title)).toHaveCount(0);

    await page.reload();
    await expect(page.getByText(fixtures.fixture.courseA.title)).toBeVisible();

    const { publishableKey, supabaseUrl } = getIntegrationEnv();
    const client = createClient(supabaseUrl, publishableKey, { auth: { persistSession: false } });
    const { error: signInError } = await client.auth.signInWithPassword(fixtures.credentials.studentA);
    expect(signInError).toBeNull();
    const { data: students, error: studentsError } = await client.from("aluno").select("id");
    const { data: enrollments, error: enrollmentsError } = await client.from("inscricao").select("id");
    expect(studentsError).toBeNull();
    expect(enrollmentsError).toBeNull();
    expect(students?.map(({ id }) => id)).toEqual([fixtures.fixture.studentA.id]);
    expect(enrollments?.map(({ id }) => id)).toEqual([fixtures.fixture.enrollmentA]);
  });

  test("instrutor vê somente a própria turma e alunos vinculados", async ({ page, context, baseURL }) => {
    const origin = baseURL ?? "http://127.0.0.1:3100";
    await loginWithSsrSession({
      baseURL: origin,
      context,
      role: "instructor",
      email: fixtures.credentials.instructorA.email,
      name: fixtures.fixture.instructorA.name,
    });

    await page.goto("/instrutor");
    await expect(page.getByRole("heading", { name: "Portal do instrutor" })).toBeVisible();
    await expect(page.getByRole("heading", { name: fixtures.fixture.instructorA.name })).toBeVisible();
    await expect(page.getByText(fixtures.fixture.courseA.title)).toBeVisible();
    await expect(page.getByText(fixtures.fixture.studentA.name)).toBeVisible();
    await expect(page.getByText(fixtures.fixture.courseB.title)).toHaveCount(0);
    await expect(page.getByText(fixtures.fixture.studentB.name)).toHaveCount(0);

    await page.reload();
    await expect(page.getByText(fixtures.fixture.courseA.title)).toBeVisible();

    const { publishableKey, supabaseUrl } = getIntegrationEnv();
    const client = createClient(supabaseUrl, publishableKey, { auth: { persistSession: false } });
    const { error: signInError } = await client.auth.signInWithPassword(fixtures.credentials.instructorA);
    expect(signInError).toBeNull();
    const { data: enrollments, error: enrollmentsError } = await client.from("inscricao").select("id");
    const { data: students, error: studentsError } = await client.from("aluno").select("id");
    expect(enrollmentsError).toBeNull();
    expect(studentsError).toBeNull();
    expect(enrollments?.map(({ id }) => id)).toEqual([fixtures.fixture.enrollmentA]);
    expect(students?.map(({ id }) => id)).toEqual([fixtures.fixture.studentA.id]);
  });

  test("sessão expirada bloqueia novamente os dois portais", async ({ page, context, baseURL }) => {
    const origin = baseURL ?? "http://127.0.0.1:3100";
    for (const portal of [
      { path: "/aluno", role: "student" as const, credentials: fixtures.credentials.studentA, name: fixtures.fixture.studentA.name },
      { path: "/instrutor", role: "instructor" as const, credentials: fixtures.credentials.instructorA, name: fixtures.fixture.instructorA.name },
    ]) {
      await loginWithSsrSession({
        baseURL: origin,
        context,
        role: portal.role,
        email: portal.credentials.email,
        name: portal.name,
      });
      expect((await context.request.get(portal.path)).status()).toBe(200);
      expect((await context.request.delete("/api/auth/session", {
        data: {},
        headers: { Origin: origin, "Sec-Fetch-Site": "same-origin" },
      })).status()).toBe(200);
      await page.goto(portal.path);
      await expect(page).toHaveURL(new RegExp(`/login\\?status=required&next=${portal.path}`));
    }
  });
});
