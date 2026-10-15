import { loadEnvFile } from "node:process";
import { randomBytes } from "node:crypto";

import { createClient } from "@supabase/supabase-js";
import type { BrowserContext, Page, TestInfo } from "@playwright/test";
import { assertSafeWritableIntegrationEnv as assertSafeWritableIntegrationEnvValues } from "./safe-writable-env";

type IntegrationEnv = {
  adminEmail: string;
  adminPassword: string;
  functionsBaseUrl: string;
  publishableKey: string;
  serviceRoleKey: string;
  supabaseUrl: string;
};

type AuthRole = "admin" | "student" | "instructor";

const FALLBACK_ADMIN_PASSWORD = "SenhaForte#2026";
const FALLBACK_STUDENT_PASSWORD = "AlunoForte#2026";

const CANONICAL_DOCS = {
  apiCatalog: "docs/api/README.md",
  authSession: "docs/api/auth-session.md",
  edgeFunctions: "docs/api/edge-functions.md",
} as const;

let envCache: IntegrationEnv | null = null;
let serviceClientCache: ReturnType<typeof createClient> | null = null;
let publishableClientCache: ReturnType<typeof createClient> | null = null;

export type CheckoutTarget = {
  classId: string;
  courseId: string;
  courseTitle: string;
  coursePath: string;
  location: string | null;
  modality: string;
  startDate: string;
  time: string;
};

export type TrainingPathTarget = {
  id: string;
  name: string;
};

function isPlaceholderValue(value: string) {
  return (
    !value ||
    value.includes("example.supabase.co") ||
    value.includes("placeholder")
  );
}

function ensureEnvLoaded() {
  for (const envFile of [".env.local", ".env.e2e.local"]) {
    try {
      loadEnvFile(envFile);
    } catch {
      // O arquivo pode não existir em alguns ambientes; a validação abaixo cobre isso.
    }
  }
}

export function getCanonicalDocs() {
  return CANONICAL_DOCS;
}

export function hasRealIntegrationEnv() {
  ensureEnvLoaded();

  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? "";
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

  return ![
    supabaseUrl,
    publishableKey,
    serviceRoleKey,
  ].some(isPlaceholderValue);
}

export function assertSafeWritableIntegrationEnv() {
  ensureEnvLoaded();
  assertSafeWritableIntegrationEnvValues(process.env);
}

export function annotateCanonicalDoc(testInfo: TestInfo, docPath: string) {
  testInfo.annotations.push({ type: "canonical-doc", description: docPath });
}

export function getIntegrationEnv(): IntegrationEnv {
  if (envCache) return envCache;

  ensureEnvLoaded();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    "";
  const functionsBaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_FUNCTIONS_URL?.replace(/\/$/, "") ??
    (supabaseUrl ? `${supabaseUrl.replace(/\/$/, "")}/functions/v1` : "");

  const adminEmail = process.env.E2E_ADMIN_EMAIL ?? "admin-contract@rhcursos.test";
  const adminPassword = process.env.ADMIN_PASSWORD ?? FALLBACK_ADMIN_PASSWORD;

  const missing = [
    !supabaseUrl && "NEXT_PUBLIC_SUPABASE_URL",
    !publishableKey && "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    !serviceRoleKey && "SUPABASE_SERVICE_ROLE_KEY",
    !functionsBaseUrl && "NEXT_PUBLIC_SUPABASE_FUNCTIONS_URL",
  ].filter(Boolean);

  if (missing.length > 0) {
    throw new Error(`Ambiente de integração incompleto: ${missing.join(", ")}.`);
  }

  envCache = {
    adminEmail,
    adminPassword,
    functionsBaseUrl,
    publishableKey,
    serviceRoleKey,
    supabaseUrl,
  };

  return envCache;
}

export function createServiceRoleClient() {
  if (serviceClientCache) return serviceClientCache;

  const { serviceRoleKey, supabaseUrl } = getIntegrationEnv();
  serviceClientCache = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return serviceClientCache;
}

export function createPublishableClient() {
  if (publishableClientCache) return publishableClientCache;

  const { publishableKey, supabaseUrl } = getIntegrationEnv();
  publishableClientCache = createClient(supabaseUrl, publishableKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return publishableClientCache;
}

async function findUserByEmail(email: string) {
  const supabase = createServiceRoleClient();
  let page = 1;
  const perPage = 200;

  for (;;) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error) throw error;

    const found = data.users.find((user) => user.email?.toLowerCase() === email.toLowerCase()) ?? null;
    if (found) return found;
    if (data.users.length < perPage) return null;

    page += 1;
  }
}

export async function ensureAuthUser(options: {
  email: string;
  name: string;
  password?: string;
  role: AuthRole;
}) {
  assertSafeWritableIntegrationEnv();
  const supabase = createServiceRoleClient();
  const password =
    options.password ?? (options.role === "admin" ? getIntegrationEnv().adminPassword : FALLBACK_STUDENT_PASSWORD);
  const existing = await findUserByEmail(options.email);

  if (existing) {
    const { error } = await supabase.auth.admin.updateUserById(existing.id, {
      password,
      email_confirm: true,
      app_metadata: { ...existing.app_metadata, role: options.role },
      user_metadata: { ...existing.user_metadata, name: options.name },
    });

    if (error) throw error;
    const { error: profileError } = await supabase
      .from("profiles")
      .upsert({ id: existing.id, role: options.role }, { onConflict: "id" });
    if (profileError) throw profileError;
    return { email: options.email, password, userId: existing.id };
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email: options.email,
    password,
    email_confirm: true,
    app_metadata: { role: options.role },
    user_metadata: { name: options.name },
  });

  if (error) throw error;
  if (!data.user) throw new Error(`Não foi possível criar o usuário ${options.email}.`);

  const { error: profileError } = await supabase
    .from("profiles")
    .upsert({ id: data.user.id, role: options.role }, { onConflict: "id" });
  if (profileError) throw profileError;

  return { email: options.email, password, userId: data.user.id };
}

const PORTAL_FIXTURE = {
  studentA: { id: "e2e-portal-student-a", email: "portal-student-a@rhcursos.test", name: "Aluno Portal A" },
  studentB: { id: "e2e-portal-student-b", email: "portal-student-b@rhcursos.test", name: "Aluno Portal B" },
  instructorA: { id: "e2e-portal-instructor-a", email: "portal-instructor-a@rhcursos.test", name: "Instrutor Portal A" },
  instructorB: { id: "e2e-portal-instructor-b", email: "portal-instructor-b@rhcursos.test", name: "Instrutor Portal B" },
  courseA: { id: "e2e-portal-course-a", title: "Curso Isolado Portal A", slug: "e2e-portal-course-a" },
  courseB: { id: "e2e-portal-course-b", title: "Curso Isolado Portal B", slug: "e2e-portal-course-b" },
  classA: "e2e-portal-class-a",
  classB: "e2e-portal-class-b",
  enrollmentA: "e2e-portal-enrollment-a",
  enrollmentB: "e2e-portal-enrollment-b",
} as const;

const ADMIN_ENROLLMENT_FIXTURE = {
  courseId: "e2e-admin-enrollment-course",
  classId: "e2e-admin-enrollment-class",
  title: "Curso isolado para inscrição administrativa",
  slug: "e2e-admin-enrollment-course",
} as const;

export async function ensureAdminEnrollmentTarget(): Promise<CheckoutTarget> {
  assertSafeWritableIntegrationEnv();
  const supabase = createServiceRoleClient();

  const { error: courseError } = await supabase.from("curso").upsert({
    id: ADMIN_ENROLLMENT_FIXTURE.courseId,
    titulo: ADMIN_ENROLLMENT_FIXTURE.title,
    slug: ADMIN_ENROLLMENT_FIXTURE.slug,
    carga_horaria: 8,
    preco_base: 100,
    status: "Ativo",
  });
  if (courseError) throw courseError;

  const { error: classError } = await supabase.from("turma").upsert({
    id: ADMIN_ENROLLMENT_FIXTURE.classId,
    curso_id: ADMIN_ENROLLMENT_FIXTURE.courseId,
    data_inicio: "2099-10-01",
    data_fim: "2099-10-02",
    horario: "09:00",
    vagas_total: 10,
    vagas_preenchidas: 0,
    preco_turma: 100,
    modalidade: "Online",
    status: "Aberta",
    local: "Sala E2E isolada",
    deleted_at: null,
  });
  if (classError) throw classError;

  return {
    classId: ADMIN_ENROLLMENT_FIXTURE.classId,
    courseId: ADMIN_ENROLLMENT_FIXTURE.courseId,
    courseTitle: ADMIN_ENROLLMENT_FIXTURE.title,
    coursePath: `/cursos/${ADMIN_ENROLLMENT_FIXTURE.slug}`,
    location: "Sala E2E isolada",
    modality: "Online",
    startDate: "2099-10-01",
    time: "09:00",
  };
}

export async function cleanupAdminEnrollmentTarget(email: string) {
  assertSafeWritableIntegrationEnv();
  const supabase = createServiceRoleClient();
  const errors: unknown[] = [];

  try {
    await cleanupEnrollmentArtifacts(email);
  } catch (error) {
    errors.push(error);
  }

  const { error: classError } = await supabase
    .from("turma")
    .delete()
    .eq("id", ADMIN_ENROLLMENT_FIXTURE.classId);
  if (classError) errors.push(classError);

  const { error: courseError } = await supabase
    .from("curso")
    .delete()
    .eq("id", ADMIN_ENROLLMENT_FIXTURE.courseId);
  if (courseError) errors.push(courseError);

  if (errors.length > 0) {
    throw new AggregateError(errors, "Falha ao limpar a fixture de inscrição administrativa.");
  }
}

export async function cleanupPortalFixtures() {
  assertSafeWritableIntegrationEnv();
  const supabase = createServiceRoleClient();

  for (const [table, ids] of [
    ["inscricao", [PORTAL_FIXTURE.enrollmentA, PORTAL_FIXTURE.enrollmentB]],
    ["turma", [PORTAL_FIXTURE.classA, PORTAL_FIXTURE.classB]],
    ["curso", [PORTAL_FIXTURE.courseA.id, PORTAL_FIXTURE.courseB.id]],
    ["aluno", [PORTAL_FIXTURE.studentA.id, PORTAL_FIXTURE.studentB.id]],
    ["instrutor", [PORTAL_FIXTURE.instructorA.id, PORTAL_FIXTURE.instructorB.id]],
  ] as const) {
    const { error } = await supabase.from(table).delete().in("id", ids);
    if (error) throw error;
  }

  for (const email of [
    PORTAL_FIXTURE.studentA.email,
    PORTAL_FIXTURE.studentB.email,
    PORTAL_FIXTURE.instructorA.email,
    PORTAL_FIXTURE.instructorB.email,
  ]) {
    const user = await findUserByEmail(email);
    if (!user) continue;
    const { error } = await supabase.auth.admin.deleteUser(user.id);
    if (error) throw error;
  }
}

export async function ensurePortalFixtures() {
  assertSafeWritableIntegrationEnv();
  await cleanupPortalFixtures();
  const supabase = createServiceRoleClient();

  const studentA = await ensureAuthUser({
    email: PORTAL_FIXTURE.studentA.email,
    name: PORTAL_FIXTURE.studentA.name,
    role: "student",
  });
  const studentB = await ensureAuthUser({
    email: PORTAL_FIXTURE.studentB.email,
    name: PORTAL_FIXTURE.studentB.name,
    role: "student",
  });
  const instructorA = await ensureAuthUser({
    email: PORTAL_FIXTURE.instructorA.email,
    name: PORTAL_FIXTURE.instructorA.name,
    role: "instructor",
  });
  const instructorB = await ensureAuthUser({
    email: PORTAL_FIXTURE.instructorB.email,
    name: PORTAL_FIXTURE.instructorB.name,
    role: "instructor",
  });

  const writes = [
    supabase.from("aluno").insert([
      { id: PORTAL_FIXTURE.studentA.id, nome_completo: PORTAL_FIXTURE.studentA.name, email: PORTAL_FIXTURE.studentA.email, user_id: studentA.userId },
      { id: PORTAL_FIXTURE.studentB.id, nome_completo: PORTAL_FIXTURE.studentB.name, email: PORTAL_FIXTURE.studentB.email, user_id: studentB.userId },
    ]),
    supabase.from("instrutor").insert([
      { id: PORTAL_FIXTURE.instructorA.id, nome: PORTAL_FIXTURE.instructorA.name, email: PORTAL_FIXTURE.instructorA.email, user_id: instructorA.userId, especialidade: "Isolamento A" },
      { id: PORTAL_FIXTURE.instructorB.id, nome: PORTAL_FIXTURE.instructorB.name, email: PORTAL_FIXTURE.instructorB.email, user_id: instructorB.userId, especialidade: "Isolamento B" },
    ]),
    supabase.from("curso").insert([
      { id: PORTAL_FIXTURE.courseA.id, titulo: PORTAL_FIXTURE.courseA.title, slug: PORTAL_FIXTURE.courseA.slug, carga_horaria: 8, preco_base: 100, status: "Ativo" },
      { id: PORTAL_FIXTURE.courseB.id, titulo: PORTAL_FIXTURE.courseB.title, slug: PORTAL_FIXTURE.courseB.slug, carga_horaria: 8, preco_base: 100, status: "Ativo" },
    ]),
  ];
  for (const write of writes) {
    const { error } = await write;
    if (error) throw error;
  }

  const { error: classesError } = await supabase.from("turma").insert([
    { id: PORTAL_FIXTURE.classA, curso_id: PORTAL_FIXTURE.courseA.id, instrutor_id: PORTAL_FIXTURE.instructorA.id, data_inicio: "2099-10-01", data_fim: "2099-10-02", vagas_total: 10, vagas_preenchidas: 1, preco_turma: 100, modalidade: "Online", status: "Aberta", local: "Sala A" },
    { id: PORTAL_FIXTURE.classB, curso_id: PORTAL_FIXTURE.courseB.id, instrutor_id: PORTAL_FIXTURE.instructorB.id, data_inicio: "2099-11-01", data_fim: "2099-11-02", vagas_total: 10, vagas_preenchidas: 1, preco_turma: 100, modalidade: "Online", status: "Aberta", local: "Sala B" },
  ]);
  if (classesError) throw classesError;

  const { error: enrollmentsError } = await supabase.from("inscricao").insert([
    { id: PORTAL_FIXTURE.enrollmentA, aluno_id: PORTAL_FIXTURE.studentA.id, turma_id: PORTAL_FIXTURE.classA, status_inscricao: "Confirmada", status_pagamento: "Pendente", valor_pago: 0 },
    { id: PORTAL_FIXTURE.enrollmentB, aluno_id: PORTAL_FIXTURE.studentB.id, turma_id: PORTAL_FIXTURE.classB, status_inscricao: "Confirmada", status_pagamento: "Pendente", valor_pago: 0 },
  ]);
  if (enrollmentsError) throw enrollmentsError;

  return {
    fixture: PORTAL_FIXTURE,
    credentials: { studentA, studentB, instructorA, instructorB },
  };
}

/**
 * Autentica um contexto Playwright pelo mesmo endpoint Supabase SSR usado pelo
 * produto. O cookie fica no cookie jar do BrowserContext (httpOnly), sem
 * expor/persistir access ou refresh tokens no browser.
 */
export async function loginWithSsrSession(options: {
  baseURL: string;
  context: BrowserContext;
  email?: string;
  name?: string;
  role?: AuthRole;
}) {
  const role = options.role ?? "admin";
  const email = options.email ?? `${role}-contract@rhcursos.test`;
  const credentials = await ensureAuthUser({
    email,
    name: options.name ?? `E2E ${role}`,
    role,
  });
  const response = await options.context.request.post(
    new URL("/api/auth/session", options.baseURL).toString(),
    {
      data: {
        email: credentials.email,
        password: credentials.password,
        role,
      },
      headers: {
        origin: new URL(options.baseURL).origin,
        "sec-fetch-site": "same-origin",
        "cf-connecting-ip": createUniqueIp(`epic15-${role}-ssr`),
        "x-forwarded-for": createUniqueIp(`epic15-${role}-ssr-forwarded`),
        "x-real-ip": createUniqueIp(`epic15-${role}-ssr-real`),
      },
    }
  );

  if (!response.ok()) {
    throw new Error(
      `Falha fechada ao autenticar fixture ${role} via SSR: ${response.status()} ${await response.text()}`
    );
  }

  const payload = (await response.json()) as {
    aal?: string;
    ok?: boolean;
    session?: { email?: string; role?: string };
  };
  if (
    payload.ok !== true ||
    payload.session?.email !== credentials.email ||
    payload.session?.role !== role
  ) {
    throw new Error("Resposta SSR não confirmou a identidade esperada da fixture E2E.");
  }

  return payload;
}

export async function cleanupEnrollmentArtifacts(email: string) {
  assertSafeWritableIntegrationEnv();
  const supabase = createServiceRoleClient();
  const normalizedEmail = email.toLowerCase();

  const { data: students, error: studentLookupError } = await supabase
    .from("aluno")
    .select("id")
    .ilike("email", normalizedEmail);

  if (studentLookupError) throw studentLookupError;
  if (!students || students.length === 0) return;

  const studentIds = students.map((student) => student.id);

  const { error: enrollmentDeleteError } = await supabase
    .from("inscricao")
    .delete()
    .in("aluno_id", studentIds);

  if (enrollmentDeleteError) throw enrollmentDeleteError;

  const { error: studentDeleteError } = await supabase
    .from("aluno")
    .delete()
    .in("id", studentIds);

  if (studentDeleteError) throw studentDeleteError;
}

export async function resolveAvailableCheckoutCoursePath() {
  const target = await resolveAvailableCheckoutTarget();
  return target.coursePath;
}

export async function resolveAvailableCheckoutTargets(limit = 10): Promise<CheckoutTarget[]> {
  const supabase = createPublishableClient();

  const { data: classes, error: classesError } = await supabase
    // A UI pública lê a projeção que já exclui soft-deleted. Consultar a
    // tabela base aqui selecionava turmas antigas sem CTA no catálogo.
    .from("turma_publica")
    .select("id,curso_id,data_inicio,horario,modalidade,local,status,vagas_restantes")
    .order("data_inicio", { ascending: true });

  if (classesError) throw classesError;
  const visibleOpenClasses = (classes ?? [])
    .filter((item) => ["Aberta", "PoucasVagas"].includes(item.status) && item.vagas_restantes > 0)
    .sort((left, right) => left.data_inicio.localeCompare(right.data_inicio));

  if (visibleOpenClasses.length === 0) {
    throw new Error("Nenhuma turma pública disponível para checkout foi encontrada no ambiente de integração.");
  }

  const courseIds = [...new Set(visibleOpenClasses.map((item) => item.curso_id))];
  const { data: courses, error: coursesError } = await supabase
    .from("curso")
    .select("id,slug,titulo")
    .is("deleted_at", null)
    .in("id", courseIds)
    .in("status", ["Ativo", "Destaque", "EmBreve"]);

  if (coursesError) throw coursesError;

  const availableCourses = new Map(
    (courses ?? [])
      .filter((course) => Boolean(course.slug))
      .map((course) => [course.id, course])
  );

  const targets = visibleOpenClasses
    .map((trainingClass) => {
      const course = availableCourses.get(trainingClass.curso_id);
      if (!course?.slug) return null;

      return {
        classId: trainingClass.id,
        courseId: trainingClass.curso_id,
        courseTitle: course.titulo,
        coursePath: `/cursos/${course.slug}`,
        location: trainingClass.local,
        modality: trainingClass.modalidade,
        startDate: trainingClass.data_inicio,
        time: trainingClass.horario
      } satisfies CheckoutTarget;
    })
    .filter((target): target is CheckoutTarget => Boolean(target));

  const uniqueTargets = targets.filter(
    (target, index, collection) => collection.findIndex((item) => item.courseId === target.courseId) === index
  );

  if (uniqueTargets.length === 0) {
    throw new Error("Nenhum curso público com turma disponível foi encontrado no ambiente de integração.");
  }

  return uniqueTargets.slice(0, limit);
}

export async function resolveAvailableCheckoutTarget() {
  const [target] = await resolveAvailableCheckoutTargets(1);
  return target;
}

export async function openAvailableCheckout(page: Page) {
  const target = await resolveAvailableCheckoutTarget();

  await page.goto(`${target.coursePath}/checkout?classId=${target.classId}`, {
    waitUntil: "domcontentloaded",
  });
  await page.getByRole("heading", { name: "Enviar pré-inscrição" }).waitFor({ state: "visible" });

  return target;
}

export async function resolveAvailableTrainingPath(): Promise<TrainingPathTarget> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("trilha")
    .select("id,nome")
    .order("nome", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  if (!data?.id || !data.nome) {
    throw new Error("Nenhuma trilha disponível foi encontrada no ambiente de integração.");
  }

  return { id: data.id, name: data.nome };
}

export async function resolveUsableCheckoutTarget(page: Page, limit = 10) {
  const targets = await resolveAvailableCheckoutTargets(limit);
  const attempts: string[] = [];

  for (const target of targets) {
    // O App Store mantém polling de sessão e subscriptions Realtime. Portanto,
    // `networkidle` não é uma condição confiável para saber se o CTA renderizou.
    // A navegação termina ao carregar o DOM e a disponibilidade é confirmada
    // explicitamente pelo botão que este helper precisa exercitar.
    await page.goto(target.coursePath, { waitUntil: "domcontentloaded" });

    const button = page.getByRole("button", { name: "Enviar pré-inscrição" }).first();
    const isVisible = await button
      .waitFor({ state: "visible", timeout: 10_000 })
      .then(() => true)
      .catch(() => false);

    if (!isVisible) {
      attempts.push(`${target.coursePath} (CTA ausente)`);
      continue;
    }

    const openClassesLabel = await page
      .locator("text=/turmas abertas no calendário/")
      .first()
      .textContent()
      .catch(() => null);

    if (await button.isEnabled()) {
      return target;
    }

    attempts.push(`${target.coursePath} (${openClassesLabel ?? "CTA desabilitado"})`);
  }

  throw new Error(`Nenhum curso com checkout utilizável foi encontrado no frontend. Tentativas: ${attempts.join("; ")}`);
}

export function createUniqueEmail(prefix: string) {
  const slug = prefix.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();
  return `${slug}-${Date.now()}@rhcursos.test`;
}

export function createUniqueIp(seed: string) {
  const random = randomBytes(8).toString("hex");
  const seedFragment = Buffer.from(seed).toString("hex").slice(0, 8).padEnd(8, "0");
  return `2001:db8:${seedFragment.slice(0, 4)}:${seedFragment.slice(4, 8)}:${random.slice(0, 4)}:${random.slice(4, 8)}:${random.slice(8, 12)}:${random.slice(12, 16)}`;
}
