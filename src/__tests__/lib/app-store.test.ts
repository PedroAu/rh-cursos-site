import React, { useEffect } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import type { CurrentSession, Enrollment, Lead, Student } from "@/types";

const mocks = vi.hoisted(() => {
  const trainingPaths = [
    {
      id: "path-1",
      code: "DP",
      name: "Departamento Pessoal",
      shortName: "DP",
      slug: "departamento-pessoal",
      description: "Trilha de departamento pessoal",
      icon: "Users",
      courseCount: 1,
    },
  ];
  const mockCourses = [
    {
      id: "course-1",
      slug: "curso-base",
      title: "Curso Base",
      pathId: "path-1",
      pathName: "Departamento Pessoal",
      category: "DP",
      categories: ["DP"],
      modality: "Ao vivo online",
      modalities: ["Ao vivo online"],
      durationLabel: "8h",
      durationHours: 8,
      level: "Básico",
      price: 1000,
      shortDescription: "Curso base",
      fullDescription: "Curso base completo",
      targetAudience: ["Profissionais"],
      objectives: ["Aprender"],
      benefits: ["Material"],
      modules: [],
      instructorId: "inst-1",
      image: "/course.png",
      rating: 4.8,
      studentsCount: 10,
      status: "Ativo",
      featured: false,
      nextClassId: "class-1",
    },
  ];
  const mockClasses = [
    {
      id: "class-1",
      courseId: "course-1",
      startDate: "2026-07-01T09:00:00.000Z",
      endDate: "2026-07-01T17:00:00.000Z",
      time: "09:00 às 17:00",
      modality: "Ao vivo online",
      location: "Online",
      instructorId: "inst-1",
      totalSeats: 30,
      manualFilledSeats: 5,
      filledSeats: 5,
      availableSeats: 25,
      status: "Inscrições abertas",
      price: 1000,
      notes: "Turma base",
    },
  ];
  const mockLeads = [
    {
      id: "lead-1",
      name: "Lead Existente",
      email: "lead.existente@example.com",
      phone: "(61) 99999-2222",
      courseInterest: "Curso Base",
      organization: "Empresa",
      teamSize: 5,
      preferredModality: "Ao vivo online",
      trainingObjective: "Capacitar equipe",
      mainChallenges: "Agenda",
      origin: "Site",
      status: "Novo",
      message: "Mensagem",
      createdAt: "2026-06-01T12:00:00.000Z",
    },
  ];
  const mockEnrollments = [
    {
      id: "enrollment-1",
      studentName: "Aluno Existente",
      email: "aluno@example.com",
      phone: "(61) 99999-3333",
      cpf: "123.456.789-10",
      organization: "Empresa",
      jobTitle: "Analista",
      enrollmentType: "Pessoa física",
      paymentMethod: "Pix",
      paymentStatus: "Pago",
      amountPaid: 890,
      courseId: "course-1",
      classId: "class-1",
      status: "Confirmada",
      createdAt: "2026-06-01T12:00:00.000Z",
      notes: "",
    },
  ];
  const mockInstructors = [
    {
      id: "inst-1",
      name: "Instrutor Base",
      email: "instrutor@example.com",
      phone: "(61) 3965-1929",
      specialty: "DP",
      bio: "Bio",
      education: "MBA",
      photoUrl: "",
      courseIds: ["course-1"],
      rating: 4.8,
      avatar: "IB",
      status: "Ativo",
    },
  ];

  return {
    pathname: "/",
    supabaseConfigured: false,
    supabaseClient: {
      // REC-204 Fase B: com sessão admin (SSR), a store abre canais realtime
      // pelo cliente browser. Stub encadeável channel().on().subscribe().
      channel: vi.fn((_name: string) => {
        const chainable = {
          on: vi.fn(() => chainable),
          subscribe: vi.fn(() => chainable),
        };
        return chainable;
      }),
      removeChannel: vi.fn(),
      // Follow-up REC-204 (post-mortem REC-502): antes de abrir os canais admin,
      // a store autentica o realtime com um token efêmero via `realtime.setAuth`.
      realtime: {
        setAuth: vi.fn(),
      },
      auth: {
        setSession: vi.fn(),
        signOut: vi.fn(() => Promise.resolve()),
      },
    },
    fetchPublicCatalog: vi.fn(),
    fetchPublicBlogPosts: vi.fn(),
    functionsConfigured: false,
    invokeFunction: vi.fn(),
    toastSuccess: vi.fn(),
    toastError: vi.fn(),
    fetchMock: vi.fn(),
    data: {
      courseCoverByPath: { "path-1": "/course.png" },
      defaultCourseCover: "/default-course.png",
      mockBlogPosts: [
        {
          id: "post-1",
          title: "Post Base",
          slug: "post-base",
          summary: "Resumo",
          content: "Conteúdo",
          category: "Tecnologia",
          tags: ["base"],
          author: "Equipe RH Cursos",
          date: "2026-06-01T12:00:00.000Z",
          readingTime: "5 min",
          status: "Publicado",
          image: "/post.png",
          relatedCourseId: "course-1",
        },
      ],
      mockClasses,
      mockCourses,
      mockEnrollments,
      mockInstructors,
      mockLeads,
      mockStudents: [],
      mockTestimonials: [],
      trainingPaths,
    },
  };
});

vi.mock("next/navigation", () => ({
  usePathname: () => mocks.pathname,
}));

vi.mock("@/lib/course-covers", () => ({
  courseCoverByPath: mocks.data.courseCoverByPath,
  defaultCourseCover: mocks.data.defaultCourseCover,
}));
vi.mock("sonner", () => ({
  toast: {
    success: mocks.toastSuccess,
    error: mocks.toastError,
  },
}));

vi.mock("@/lib/supabase/client", () => ({
  get isSupabaseConfigured() {
    return mocks.supabaseConfigured;
  },
  get supabase() {
    return mocks.supabaseConfigured ? mocks.supabaseClient : null;
  },
}));

vi.mock("@/lib/supabase/functions-client", () => ({
  get isFunctionsConfigured() {
    return mocks.functionsConfigured;
  },
  invokeFunction: mocks.invokeFunction,
}));

vi.mock("@/lib/supabase/rh-cursos-api", () => ({
  fetchPublicCatalogFromSupabase: mocks.fetchPublicCatalog,
  fetchPublicBlogPostsFromSupabase: mocks.fetchPublicBlogPosts,
  isExplicitPublicTestBaselineEnabled: vi.fn(() => false),
}));

type Store = ReturnType<AppStoreModule["useAppStore"]>;
type AppStoreModule = typeof import("@/lib/app-store");

let AppStoreProvider: AppStoreModule["AppStoreProvider"];
let buildResourceConfig: typeof import("@/lib/admin-resource-configs")["buildResourceConfig"];
let useAppStore: AppStoreModule["useAppStore"];
let useCourseBySlug: AppStoreModule["useCourseBySlug"];
let useDashboardCharts: AppStoreModule["useDashboardCharts"];
let AdminResourcePage: typeof import("@/views/admin/AdminResourcePage")["AdminResourcePage"];
let mockClasses: Array<(typeof mocks.data.mockClasses)[number]>;
let mockCourses: Array<(typeof mocks.data.mockCourses)[number]>;
let mockLeads: Array<(typeof mocks.data.mockLeads)[number]>;

const h = React.createElement;

function StoreProbe({ onStore }: { onStore: (store: Store) => void }) {
  const store = useAppStore();

  useEffect(() => {
    onStore(store);
  }, [onStore, store]);

  return h(
    "div",
    null,
    h("span", { "data-testid": "session-email" }, store.currentSession?.email ?? "none"),
    h("span", { "data-testid": "course-count" }, store.courses.length),
    h("span", { "data-testid": "lead-count" }, store.leads.length),
    h("span", { "data-testid": "student-count" }, store.students.length),
    h("span", { "data-testid": "enrollment-count" }, store.enrollments.length)
  );
}

function CourseProbe({ slug }: { slug?: string }) {
  const course = useCourseBySlug(slug);
  return h("span", { "data-testid": "course-title" }, course?.title ?? "missing");
}

function DashboardProbe() {
  const charts = useDashboardCharts();
  return h(
    "div",
    null,
    h("span", { "data-testid": "lead-chart-count" }, charts.leadsByStatus.length),
    h("span", { "data-testid": "revenue-chart-count" }, charts.revenueByMonth.length),
    h("span", { "data-testid": "modality-chart-count" }, charts.classesByModality.length)
  );
}

function BrokenConsumer() {
  useAppStore();
  return null;
}

function renderStore(
  initialSession?: CurrentSession | null,
  initialData?: Parameters<typeof AppStoreProvider>[0]["initialData"],
  bootstrapPublicData?: boolean
) {
  let latestStore: Store | undefined;
  const onStore = vi.fn((store: Store) => {
    latestStore = store;
  });

  const view = render(
    h(AppStoreProvider, { initialSession, initialData, bootstrapPublicData }, h(StoreProbe, { onStore }))
  );

  return {
    onStore,
    get store() {
      if (!latestStore) {
        throw new Error("Store was not captured by StoreProbe");
      }
      return latestStore;
    },
    rerender() {
      view.rerender(
        h(AppStoreProvider, { initialSession, initialData, bootstrapPublicData }, h(StoreProbe, { onStore }))
      );
    },
  };
}

function buildEnrollmentPayload(
  store: Store,
): Omit<Enrollment, "id" | "createdAt" | "status" | "paymentMethod" | "paymentStatus" | "amountPaid"> {
  const targetClass = store.classes.find((item) => item.availableSeats > 0);
  const course = store.courses.find((item) => item.id === targetClass?.courseId) ?? store.courses[0];

  return {
    studentName: "Maria Teste",
    email: "maria.teste@example.com",
    phone: "(61) 99999-0000",
    cpf: "123.456.789-10",
    organization: "Empresa Teste",
    jobTitle: "Analista",
    enrollmentType: "Pessoa física",
    courseId: course?.id ?? "course-1",
    classId: targetClass?.id ?? "class-1",
    notes: "Inscrição unitária",
  };
}

function buildLeadPayload(store: Store): Omit<Lead, "id" | "createdAt" | "status"> {
  return {
    name: "Lead Teste",
    email: "lead@example.com",
    phone: "(61) 99999-1111",
    type: "Curso",
    courseInterest: store.courses[0]?.title ?? "Curso de teste",
    organization: "Empresa Lead",
    teamSize: 12,
    preferredModality: "Ao vivo online",
    trainingObjective: "Capacitação",
    mainChallenges: "Escala",
    origin: "Site",
    message: "Quero detalhes do treinamento.",
  };
}

function buildStudentPayload(): Parameters<Store["createStudent"]>[0] {
  return {
    name: "Aluno Teste",
    email: "aluno.teste@example.com",
    organization: "Órgão Teste",
  } satisfies Pick<Student, "name" | "email" | "organization">;
}

function findDeleteSessionCall() {
  return mocks.fetchMock.mock.calls.find(
    ([input, init]) => input === "/api/auth/session" && (init as RequestInit | undefined)?.method === "DELETE"
  );
}

function installMemoryStorage() {
  const values = new Map<string, string>();
  const storage = {
    get length() {
      return values.size;
    },
    clear: vi.fn(() => values.clear()),
    getItem: vi.fn((key: string) => values.get(key) ?? null),
    key: vi.fn((index: number) => Array.from(values.keys())[index] ?? null),
    removeItem: vi.fn((key: string) => values.delete(key)),
    setItem: vi.fn((key: string, value: string) => values.set(key, value)),
  };

  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: storage,
  });

  return storage;
}

describe("AppStoreProvider and hooks", () => {
  beforeAll(async () => {
    vi.resetModules();
    const appStore = await import("@/lib/app-store");

    AppStoreProvider = appStore.AppStoreProvider;
    ({ buildResourceConfig } = await import("@/lib/admin-resource-configs"));
    useAppStore = appStore.useAppStore;
    useCourseBySlug = appStore.useCourseBySlug;
    useDashboardCharts = appStore.useDashboardCharts;
    ({ AdminResourcePage } = await import("@/views/admin/AdminResourcePage"));
    mockClasses = mocks.data.mockClasses;
    mockCourses = mocks.data.mockCourses;
    mockLeads = mocks.data.mockLeads;
  });

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-06-22T12:00:00.000Z"));
    installMemoryStorage();
    mocks.fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
    global.fetch = mocks.fetchMock as unknown as typeof fetch;
    mocks.toastSuccess.mockClear();
    mocks.toastError.mockClear();
    mocks.invokeFunction.mockClear();
    mocks.functionsConfigured = false;
    mocks.supabaseConfigured = false;
    mocks.pathname = "/";
    mocks.fetchPublicCatalog.mockReset();
    mocks.fetchPublicBlogPosts.mockReset();
    mocks.supabaseClient.channel.mockClear();
    mocks.supabaseClient.removeChannel.mockClear();
    mocks.supabaseClient.realtime.setAuth.mockClear();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.useRealTimers();
    window.localStorage.clear();
    window.history.replaceState({}, "", "/");
  });

  it("throws when useAppStore is rendered without AppStoreProvider", () => {
    expect(() => render(h(BrokenConsumer))).toThrow("useAppStore must be used within AppStoreProvider");
  });

  it("hydrates the provider with an optional server session", async () => {
    const session: CurrentSession = {
      role: "admin",
      email: "admin@rhcursos.demo",
      name: "Admin RH Cursos",
    };
    mocks.fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ session, token: "renewed.token" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    const harness = renderStore(session);

    expect(screen.getByTestId("session-email")).toHaveTextContent(session.email);

    await waitFor(() => expect(harness.onStore).toHaveBeenCalled());
    expect(harness.store.currentSession).toEqual(session);
    // REC-204 Fase B: nenhum token HMAC é persistido no browser.
  });

  it("subscribes to turma changes so public availability is refreshed in real time", async () => {
    mocks.supabaseConfigured = true;
    mocks.fetchPublicCatalog.mockResolvedValue({
      courses: mockCourses,
      classes: mockClasses,
      instructors: mocks.data.mockInstructors,
      trainingPaths: mocks.data.trainingPaths,
      coursePublicContents: [],
      courseCategories: [],
    });
    mocks.fetchPublicBlogPosts.mockResolvedValue([]);

    renderStore();

    await waitFor(() => {
      expect(mocks.supabaseClient.channel).toHaveBeenCalledWith("turma_changes");
    });
  });

  it("sets and clears the current session via provider actions", async () => {
    const harness = renderStore();
    const session: CurrentSession = {
      role: "admin",
      email: "session@example.com",
      name: "Session User",
    };

    await act(async () => {
      harness.store.setSession(session);
    });

    expect(screen.getByTestId("session-email")).toHaveTextContent(session.email);
    expect(mocks.toastSuccess).toHaveBeenCalledWith("Login realizado.");

    await act(async () => {
      harness.store.logout();
    });

    await waitFor(() => expect(findDeleteSessionCall()).toBeTruthy());
    expect(findDeleteSessionCall()).toEqual([
      "/api/auth/session",
      expect.objectContaining({
        method: "DELETE",
        body: JSON.stringify({ accessToken: undefined }),
      }),
    ]);
    const logoutHeaders = new Headers(
      (findDeleteSessionCall()?.[1] as RequestInit | undefined)?.headers,
    );
    expect(logoutHeaders.has("cf-connecting-ip")).toBe(false);
    expect(logoutHeaders.has("x-forwarded-for")).toBe(false);
    expect(logoutHeaders.has("x-real-ip")).toBe(false);
    expect(logoutHeaders.has("x-rh-client-ip")).toBe(false);
    expect(screen.getByTestId("session-email")).toHaveTextContent("none");
    await waitFor(() => expect(mocks.toastSuccess).toHaveBeenCalledWith("Sessão local encerrada."));
  });

  it("does not rehydrate from the session endpoint after logout starts", async () => {
    const session: CurrentSession = {
      role: "admin",
      email: "session@example.com",
      name: "Session User",
    };
    mocks.fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ session, token: "initial.token" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    const harness = renderStore(session);
    await waitFor(() => expect(harness.store.currentSession).toEqual(session));

    mocks.fetchMock.mockClear();
    mocks.fetchMock.mockImplementation((_input, init) => {
      if ((init as RequestInit | undefined)?.method === "DELETE") {
        return Promise.resolve(
          new Response(JSON.stringify({ ok: true, mode: "local-only", revoked: false }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          })
        );
      }

      return Promise.resolve(
        new Response(JSON.stringify({ session, token: "stale.token" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      );
    });

    await act(async () => {
      harness.store.logout();
    });

    await waitFor(() => expect(screen.getByTestId("session-email")).toHaveTextContent("none"));
    await waitFor(() => expect(findDeleteSessionCall()).toBeTruthy());
    expect(findDeleteSessionCall()).toEqual([
      "/api/auth/session",
      expect.objectContaining({
        method: "DELETE",
        body: JSON.stringify({ accessToken: undefined }),
      }),
    ]);
    expect(
      mocks.fetchMock.mock.calls
        .filter(([, init]) => (init as RequestInit | undefined)?.method !== "GET")
        .every(([, init]) => (init as RequestInit | undefined)?.method === "DELETE")
    ).toBe(true);
  });

  // REC-204 Fase B: o logout não depende mais de um access token do browser
  // (removido do localStorage). A revogação global é server-side (signOutSSR na
  // rota DELETE), então o cenário "despite having an access token" deixou de
  // existir — teste removido junto com o caminho HMAC/token.

  it("hydrates admin leads on bootstrap exclusively through the same-origin BFF (REC-206)", async () => {
    // REC-204 Fase B / REC-206: com sessão admin SSR ativa, o reload
    // administrativo hidrata os leads pelo contrato same-origin admin-resources
    // leads/list — sem token HMAC e sem leitura via cliente Supabase direto.
    mocks.functionsConfigured = true;
    mocks.supabaseConfigured = true;
    const leadRow = {
      id: "lead-hydrated",
      nome: "Lead Hidratado",
      email: "hidratado@example.com",
      telefone: null,
      tipo: "Curso",
      tema_interesse: null,
      curso_id: null,
      orgao: null,
      num_participantes: null,
      modalidade_preferida: null,
      objetivo_treinamento: null,
      tema_treinamento: null,
      desafios_principais: null,
      origem: null,
      status_crm: "Novo",
      mensagem: null,
      created_at: "2026-06-10T12:00:00.000Z",
    };
    mocks.invokeFunction.mockResolvedValue(
      new Response(JSON.stringify({ data: [leadRow] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    // bootstrapPublicData=false isola o caminho administrativo (a hidratação
    // de leads via BFF não depende do bootstrap público). A capacidade admin
    // agora deriva do papel da sessão SSR, não de um token no localStorage.
    const harness = renderStore(
      { role: "admin", email: "admin@example.com", name: "Admin" },
      undefined,
      false
    );

    await waitFor(() =>
      expect(harness.store.leads.some((lead) => lead.id === "lead-hydrated")).toBe(true)
    );
    expect(mocks.invokeFunction).toHaveBeenCalledWith("admin-resources", {
      body: { resource: "leads", action: "list" },
    });
  });

  it("hydrates admin enrollments from the authenticated read model across pages", async () => {
    mocks.pathname = "/admin/inscricoes";
    const firstEnrollment = {
      ...mocks.data.mockEnrollments[0],
      id: "enrollment-hydrated-1",
      studentName: "Pré-inscrição Um",
      status: "Pendente" as const,
    };
    const secondEnrollment = {
      ...mocks.data.mockEnrollments[0],
      id: "enrollment-hydrated-2",
      studentName: "Pré-inscrição Dois",
      status: "Aguardando pagamento" as const,
    };

    mocks.fetchMock.mockImplementation((input: RequestInfo | URL) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url === "/api/admin/enrollments?page=1&pageSize=100") {
        return Promise.resolve(
          new Response(
            JSON.stringify({ ok: true, data: [firstEnrollment], page: 1, pageSize: 100, total: 2 }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        );
      }
      if (url === "/api/admin/enrollments?page=2&pageSize=100") {
        return Promise.resolve(
          new Response(
            JSON.stringify({ ok: true, data: [secondEnrollment], page: 2, pageSize: 100, total: 2 }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        );
      }
      return Promise.resolve(new Response(null, { status: 204 }));
    });

    const harness = renderStore(
      { role: "admin", email: "admin@example.com", name: "Admin" },
      undefined,
      false
    );

    await waitFor(() => expect(harness.store.enrollments).toHaveLength(2));
    expect(harness.store.enrollments.map((item) => item.id)).toEqual([
      "enrollment-hydrated-1",
      "enrollment-hydrated-2",
    ]);
    expect(mocks.fetchMock).toHaveBeenCalledWith(
      "/api/admin/enrollments?page=1&pageSize=100",
      expect.objectContaining({ method: "GET", cache: "no-store" })
    );
    expect(mocks.fetchMock).toHaveBeenCalledWith(
      "/api/admin/enrollments?page=2&pageSize=100",
      expect.objectContaining({ method: "GET", cache: "no-store" })
    );
  });

  it("hydrates enrollments after client-side navigation to the enrollment screen", async () => {
    const enrollment = {
      ...mocks.data.mockEnrollments[0],
      id: "enrollment-after-navigation",
      studentName: "Pré-inscrição após navegação",
      status: "Pendente" as const,
    };
    mocks.fetchMock.mockImplementation((input: RequestInfo | URL) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url === "/api/admin/enrollments?page=1&pageSize=100") {
        return Promise.resolve(
          new Response(JSON.stringify({ ok: true, data: [enrollment], page: 1, pageSize: 100, total: 1 }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          })
        );
      }
      return Promise.resolve(new Response(null, { status: 204 }));
    });

    const harness = renderStore(
      { role: "admin", email: "admin@example.com", name: "Admin" },
      undefined,
      false
    );

    await waitFor(() => expect(harness.store.enrollments).toHaveLength(0));

    mocks.pathname = "/admin/inscricoes";
    harness.rerender();

    await waitFor(() => expect(harness.store.enrollments).toEqual([enrollment]));
    expect(mocks.fetchMock).toHaveBeenCalledWith(
      "/api/admin/enrollments?page=1&pageSize=100",
      expect.objectContaining({ method: "GET", cache: "no-store" })
    );
  });

  it("authenticates the realtime channel with an ephemeral token before opening admin subscriptions", async () => {
    // Follow-up REC-204 (post-mortem REC-502, item 6): as tabelas admin têm RLS
    // `to authenticated`; o canal precisa apresentar um JWT válido obtido do BFF
    // `/api/auth/realtime-token`. Só então as subscriptions autenticadas abrem.
    mocks.functionsConfigured = true;
    mocks.supabaseConfigured = true;
    mocks.invokeFunction.mockResolvedValue(
      new Response(JSON.stringify({ data: [] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    mocks.fetchMock.mockImplementation((input: RequestInfo | URL) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url === "/api/auth/realtime-token") {
        return Promise.resolve(
          new Response(JSON.stringify({ accessToken: "rt-token", expiresAt: Date.now() + 3_600_000 }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          })
        );
      }
      return Promise.resolve(new Response(null, { status: 204 }));
    });

    renderStore({ role: "admin", email: "admin@example.com", name: "Admin" }, undefined, false);

    await waitFor(() =>
      expect(mocks.supabaseClient.realtime.setAuth).toHaveBeenCalledWith("rt-token")
    );

    const channelNames = mocks.supabaseClient.channel.mock.calls.map(([name]) => name);
    expect(channelNames).toContain("lead_changes");
  });

  it("fails closed and opens no authenticated subscription when the realtime token is denied", async () => {
    // Fail-closed: 403 (sessão perdeu autorização) trata como se não houvesse
    // sessão admin para o efeito — nenhum canal autenticado deve abrir.
    mocks.functionsConfigured = true;
    mocks.supabaseConfigured = true;
    mocks.invokeFunction.mockResolvedValue(
      new Response(JSON.stringify({ data: [] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    mocks.fetchMock.mockImplementation((input: RequestInfo | URL) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url === "/api/auth/realtime-token") {
        return Promise.resolve(
          new Response(JSON.stringify({ ok: false, error: "Acesso nao autorizado." }), {
            status: 403,
            headers: { "Content-Type": "application/json" },
          })
        );
      }
      return Promise.resolve(new Response(null, { status: 204 }));
    });

    renderStore({ role: "admin", email: "admin@example.com", name: "Admin" }, undefined, false);

    await waitFor(() =>
      expect(mocks.fetchMock).toHaveBeenCalledWith("/api/auth/realtime-token", expect.anything())
    );
    // Deixa o encadeamento de promises do fetch do token resolver.
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(mocks.supabaseClient.realtime.setAuth).not.toHaveBeenCalled();
    const channelNames = mocks.supabaseClient.channel.mock.calls.map(([name]) => name);
    expect(channelNames).not.toContain("lead_changes");
  });

  it("schedules a realtime token renewal before the access token expires", async () => {
    // Renovação agendada com base em `expiresAt`, com margem antes da expiração.
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-22T12:00:00.000Z"));
    mocks.functionsConfigured = true;
    mocks.supabaseConfigured = true;
    mocks.invokeFunction.mockResolvedValue(
      new Response(JSON.stringify({ data: [] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    let tokenCalls = 0;
    mocks.fetchMock.mockImplementation((input: RequestInfo | URL) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url === "/api/auth/realtime-token") {
        tokenCalls += 1;
        return Promise.resolve(
          new Response(
            JSON.stringify({ accessToken: `rt-${tokenCalls}`, expiresAt: Date.now() + 120_000 }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        );
      }
      return Promise.resolve(new Response(null, { status: 204 }));
    });

    await act(async () => {
      renderStore({ role: "admin", email: "admin@example.com", name: "Admin" }, undefined, false);
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });

    expect(mocks.supabaseClient.realtime.setAuth).toHaveBeenLastCalledWith("rt-1");

    // expiresAt = agora + 120s; margem de 60s ⇒ renovação agendada em ~60s.
    await act(async () => {
      await vi.advanceTimersByTimeAsync(61_000);
    });

    expect(mocks.supabaseClient.realtime.setAuth).toHaveBeenLastCalledWith("rt-2");
  });

  it("creates leads through the provider and prepends them to state", async () => {
    const harness = renderStore();
    const initialLeadCount = harness.store.leads.length;
    const payload = buildLeadPayload(harness.store);

    await act(async () => {
      await harness.store.createLead(payload);
    });

    expect(screen.getByTestId("lead-count")).toHaveTextContent(String(initialLeadCount + 1));
    expect(harness.store.leads[0]).toMatchObject({
      ...payload,
      id: "lead-1782129600000",
      status: "Novo",
      createdAt: "2026-06-22T12:00:00.000Z",
    });
    expect(mocks.toastSuccess).not.toHaveBeenCalled();
    expect(mocks.toastError).not.toHaveBeenCalled();
  });

  it("creates admin students with the canonical id returned by admin-resources", async () => {
    mocks.functionsConfigured = true;
    mocks.invokeFunction.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true, data: { id: "student-db-1" } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    const harness = renderStore({ role: "admin", email: "admin@example.com", name: "Admin" });

    await act(async () => {
      await harness.store.createStudent(buildStudentPayload());
    });

    expect(screen.getByTestId("student-count")).toHaveTextContent("1");
    expect(harness.store.students[0]).toMatchObject({
      id: "student-db-1",
      name: "Aluno Teste",
      email: "aluno.teste@example.com",
      enrollmentStatus: "Pendente",
    });
    expect(mocks.toastSuccess).toHaveBeenCalledWith("Aluno criado.");
    expect(mocks.toastError).not.toHaveBeenCalled();
  });

  it("rejects admin student success without a canonical id", async () => {
    mocks.functionsConfigured = true;
    mocks.invokeFunction.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true, data: {} }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    const harness = renderStore({ role: "admin", email: "admin@example.com", name: "Admin" });

    await act(async () => {
      await expect(harness.store.createStudent(buildStudentPayload())).rejects.toThrow(
        "Resposta inválida ao criar o aluno."
      );
    });

    expect(harness.store.students).toHaveLength(0);
    expect(mocks.toastSuccess).not.toHaveBeenCalled();
    expect(mocks.toastError).not.toHaveBeenCalled();
  });

  it("creates admin leads with the canonical identity returned by admin-resources", async () => {
    mocks.functionsConfigured = true;
    const harness = renderStore({
      role: "admin",
      email: "admin@example.com",
      name: "Admin",
    });
    const payload = buildLeadPayload(harness.store);
    mocks.invokeFunction.mockResolvedValue(
      new Response(
        JSON.stringify({
          ok: true,
          data: {
            id: "lead-db-1",
            created_at: "2026-06-22T12:30:00.000Z",
            status_crm: "Novo",
          },
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }
      )
    );

    await act(async () => {
      await harness.store.createLead(payload);
    });

    expect(mocks.invokeFunction).toHaveBeenCalledWith("admin-resources", {
      body: {
        resource: "leads",
        action: "create",
        payload: {
          ...payload,
          status: "Novo",
        },
      },
    });
    expect(mocks.invokeFunction).toHaveBeenCalledTimes(1);
    expect(harness.store.leads[0]).toMatchObject({
      ...payload,
      id: "lead-db-1",
      createdAt: "2026-06-22T12:30:00.000Z",
      status: "Novo",
    });
    expect(mocks.toastSuccess).not.toHaveBeenCalled();
    expect(mocks.toastError).not.toHaveBeenCalled();
  });

  it("uses the canonical admin lead id in subsequent status and delete mutations", async () => {
    mocks.functionsConfigured = true;
    const harness = renderStore({
      role: "admin",
      email: "admin@example.com",
      name: "Admin",
    });
    const payload = buildLeadPayload(harness.store);
    mocks.invokeFunction
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            ok: true,
            data: {
              id: "lead-db-follow-up",
              created_at: "2026-06-22T12:30:00.000Z",
              status_crm: "Novo",
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));

    await act(async () => {
      await harness.store.createLead(payload);
    });
    await act(async () => {
      await harness.store.updateLeadStatus("lead-db-follow-up", "Em atendimento");
    });
    await act(async () => {
      await harness.store.deleteLead("lead-db-follow-up");
    });

    expect(mocks.invokeFunction).toHaveBeenNthCalledWith(2, "admin-resources", {
      body: {
        resource: "leads",
        action: "update-status",
        id: "lead-db-follow-up",
        status: "Em atendimento",
      },
    });
    expect(mocks.invokeFunction).toHaveBeenNthCalledWith(3, "admin-resources", {
      body: { resource: "leads", action: "delete", id: "lead-db-follow-up" },
      keepalive: true,
    });
  });

  it.each([
    ["missing canonical identity", { ok: true, data: { status_crm: "Novo" } }],
    [
      "ok false despite canonical-looking data",
      {
        ok: false,
        data: {
          id: "lead-must-not-be-accepted",
          created_at: "2026-06-22T12:30:00.000Z",
          status_crm: "Novo",
        },
      },
    ],
  ])("rejects an invalid admin success envelope (%s) without mutating lead state", async (_case, body) => {
    mocks.functionsConfigured = true;
    const harness = renderStore({
      role: "admin",
      email: "admin@example.com",
      name: "Admin",
    });
    const initialLeadCount = harness.store.leads.length;
    mocks.invokeFunction.mockResolvedValueOnce(
      new Response(JSON.stringify(body), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    await act(async () => {
      await expect(harness.store.createLead(buildLeadPayload(harness.store))).rejects.toThrow(
        "Resposta inválida ao cadastrar o lead."
      );
    });

    expect(harness.store.leads.length).toBe(initialLeadCount);
    expect(mocks.toastSuccess).not.toHaveBeenCalled();
    expect(mocks.toastError).not.toHaveBeenCalled();
  });

  it("rejects admin lead network failures without mutating state or emitting toast", async () => {
    mocks.functionsConfigured = true;
    const harness = renderStore({
      role: "admin",
      email: "admin@example.com",
      name: "Admin",
    });
    const initialLeadCount = harness.store.leads.length;
    const payload = buildLeadPayload(harness.store);
    mocks.invokeFunction.mockRejectedValueOnce(new TypeError("Failed to fetch"));

    await act(async () => {
      await expect(harness.store.createLead(payload)).rejects.toThrow(
        "Serviço indisponível no momento. A solicitação não foi enviada."
      );
    });

    expect(harness.store.leads.length).toBe(initialLeadCount);
    expect(mocks.toastSuccess).not.toHaveBeenCalled();
    expect(mocks.toastError).not.toHaveBeenCalled();
  });

  it("rejects non-2xx admin lead responses with the safe server message", async () => {
    mocks.functionsConfigured = true;
    const harness = renderStore({
      role: "admin",
      email: "admin@example.com",
      name: "Admin",
    });
    const initialLeadCount = harness.store.leads.length;
    const payload = buildLeadPayload(harness.store);
    mocks.invokeFunction.mockResolvedValueOnce(
      new Response(JSON.stringify({ error: "Sessão administrativa inválida." }), {
        status: 403,
        headers: { "Content-Type": "application/json" },
      })
    );

    await act(async () => {
      await expect(harness.store.createLead(payload)).rejects.toThrow(
        "Sessão administrativa inválida."
      );
    });

    expect(harness.store.leads.length).toBe(initialLeadCount);
    expect(mocks.toastSuccess).not.toHaveBeenCalled();
    expect(mocks.toastError).not.toHaveBeenCalled();
  });

  it.each([400, 403, 409, 429, 500])(
    "rejects public lead sync failures with status %s without mutating state or emitting toast",
    async (status) => {
      mocks.functionsConfigured = true;
      const harness = renderStore();
      const initialLeadCount = harness.store.leads.length;
      const payload = buildLeadPayload(harness.store);
      mocks.invokeFunction.mockResolvedValue(
        new Response(JSON.stringify({ ok: false, error: "Solicitação rejeitada" }), {
          status,
          headers: { "Content-Type": "application/json" },
        })
      );

      await act(async () => {
        await expect(harness.store.createLead(payload)).rejects.toThrow("Solicitação rejeitada");
      });

      expect(harness.store.leads.length).toBe(initialLeadCount);
      expect(mocks.toastError).not.toHaveBeenCalled();
      expect(mocks.toastSuccess).not.toHaveBeenCalled();
    }
  );

  it("uses a safe fallback when the public lead sync returns a non-JSON error", async () => {
    mocks.functionsConfigured = true;
    const harness = renderStore();
    const initialLeadCount = harness.store.leads.length;
    const payload = buildLeadPayload(harness.store);
    mocks.invokeFunction.mockResolvedValue(
      new Response("upstream unavailable", {
        status: 500,
        headers: { "Content-Type": "text/plain" },
      })
    );

    await act(async () => {
      await expect(harness.store.createLead(payload)).rejects.toThrow(
        "Não foi possível cadastrar o lead."
      );
    });

    expect(harness.store.leads.length).toBe(initialLeadCount);
    expect(mocks.toastError).not.toHaveBeenCalled();
    expect(mocks.toastSuccess).not.toHaveBeenCalled();
  });

  it("rejects network failures without mutating state or emitting toast", async () => {
    mocks.functionsConfigured = true;
    const harness = renderStore();
    const initialLeadCount = harness.store.leads.length;
    const payload = buildLeadPayload(harness.store);
    mocks.invokeFunction.mockRejectedValueOnce(new TypeError("Failed to fetch"));

    await act(async () => {
      await expect(harness.store.createLead(payload)).rejects.toThrow(
        "Serviço indisponível no momento. A solicitação não foi enviada."
      );
    });

    expect(harness.store.leads.length).toBe(initialLeadCount);
    expect(mocks.toastError).not.toHaveBeenCalled();
    expect(mocks.toastSuccess).not.toHaveBeenCalled();
  });

  it("does not mutate leads while the public request is pending", async () => {
    mocks.functionsConfigured = true;
    const harness = renderStore();
    const initialLeadCount = harness.store.leads.length;
    const payload = buildLeadPayload(harness.store);
    let resolveRequest: ((response: Response) => void) | undefined;
    const request = new Promise<Response>((resolve) => {
      resolveRequest = resolve;
    });
    mocks.invokeFunction.mockReturnValueOnce(request);

    let creation: Promise<void>;
    act(() => {
      creation = harness.store.createLead(payload);
    });

    expect(harness.store.leads.length).toBe(initialLeadCount);
    expect(mocks.toastError).not.toHaveBeenCalled();
    expect(mocks.toastSuccess).not.toHaveBeenCalled();

    await act(async () => {
      resolveRequest?.(new Response(JSON.stringify({ ok: true }), { status: 201 }));
      await creation!;
    });

    await waitFor(() => expect(harness.store.leads.length).toBe(initialLeadCount + 1));
    expect(mocks.toastError).not.toHaveBeenCalled();
    expect(mocks.toastSuccess).not.toHaveBeenCalled();
  });

  it("fails closed in production when Supabase Functions are not configured", async () => {
    vi.stubEnv("NODE_ENV", "production");
    mocks.functionsConfigured = false;
    const harness = renderStore();
    const initialLeadCount = harness.store.leads.length;
    const payload = buildLeadPayload(harness.store);

    await act(async () => {
      await expect(harness.store.createLead(payload)).rejects.toThrow(
        "Serviço de atendimento indisponível. Tente novamente mais tarde."
      );
    });

    expect(harness.store.leads.length).toBe(initialLeadCount);
    expect(mocks.invokeFunction).not.toHaveBeenCalled();
    expect(mocks.toastError).not.toHaveBeenCalled();
    expect(mocks.toastSuccess).not.toHaveBeenCalled();
  });

  it("preserves the complete admin model without starting the public bootstrap", async () => {
    mocks.supabaseConfigured = true;
    mocks.fetchPublicCatalog.mockResolvedValue({
      courses: [],
      classes: [],
      instructors: [],
      trainingPaths: [],
      coursePublicContents: [],
      courseCategories: [],
    });
    mocks.fetchPublicBlogPosts.mockResolvedValue([]);
    const inactiveInstructor = {
      ...mocks.data.mockInstructors[0],
      id: "inst-inactive",
      status: "Inativo" as const,
    };
    const unpublishedContent = {
      id: "content-private",
      courseId: "course-1",
      heroSubtitle: "Rascunho administrativo",
      highlights: [],
      faqItems: [],
      sidebar: {},
      corporateCta: {},
      testimonialOverride: null,
      published: false,
    };
    const harness = renderStore(
      { role: "admin", email: "admin@example.com", name: "Admin" },
      {
        courses: mockCourses,
        classes: mockClasses,
        instructors: [inactiveInstructor],
        trainingPaths: mocks.data.trainingPaths,
        coursePublicContents: [unpublishedContent],
        blogPosts: mocks.data.mockBlogPosts,
      } as Parameters<typeof AppStoreProvider>[0]["initialData"],
      false
    );

    await act(async () => Promise.resolve());

    expect(harness.store.instructors).toEqual([inactiveInstructor]);
    expect(harness.store.coursePublicContents).toEqual([unpublishedContent]);
    expect(harness.store.blogPosts).toEqual(mocks.data.mockBlogPosts);
    expect(mocks.fetchPublicCatalog).not.toHaveBeenCalled();
    expect(mocks.fetchPublicBlogPosts).not.toHaveBeenCalled();
  });

  it("creates pending pre-enrollments from the canonical receipt without changing capacity", async () => {
    const harness = renderStore();
    const initialCourseCount = harness.store.courses.length;
    await act(async () => {
      await harness.store.upsertCourse({ title: "Curso para Inscrição" });
    });
    await waitFor(() => expect(harness.store.courses).toHaveLength(initialCourseCount + 1));

    const initialClassCount = harness.store.classes.length;
    await act(async () => {
      await harness.store.upsertClass({
        courseId: harness.store.courses[0].id,
        totalSeats: 10,
        filledSeats: 2,
        manualFilledSeats: 2,
      });
    });
    await waitFor(() => expect(harness.store.classes).toHaveLength(initialClassCount + 1));

    const initialEnrollmentCount = harness.store.enrollments.length;
    const studentsBefore = harness.store.students.map((student) => ({ ...student }));
    const payload = buildEnrollmentPayload(harness.store);
    const originalClass = harness.store.classes.find((item) => item.id === payload.classId);
    const classBefore = originalClass ? { ...originalClass } : undefined;
    mocks.toastSuccess.mockClear();
    mocks.fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({ ok: true, enrollmentId: "enrollment-db-public-1", classId: payload.classId }),
        { status: 201, headers: { "Content-Type": "application/json" } },
      ),
    );

    let receipt: Awaited<ReturnType<Store["createEnrollment"]>> | undefined;
    await act(async () => {
      receipt = await harness.store.createEnrollment(payload);
    });

    const classAfter = harness.store.classes.find((item) => item.id === payload.classId);

    expect(screen.getByTestId("enrollment-count")).toHaveTextContent(String(initialEnrollmentCount + 1));
    expect(harness.store.enrollments[0]).toMatchObject({
      ...payload,
      id: "enrollment-db-public-1",
      status: "Pendente",
      paymentMethod: null,
      createdAt: "2026-06-22T12:00:00.000Z",
    });
    expect(harness.store.students).toStrictEqual(studentsBefore);
    expect(receipt).toEqual({ enrollmentId: "enrollment-db-public-1", classId: payload.classId });
    expect(classAfter).toStrictEqual(classBefore);
    expect(mocks.toastSuccess).not.toHaveBeenCalled();
    const requestBody = JSON.parse(String(mocks.fetchMock.mock.calls.at(-1)?.[1]?.body));
    expect(requestBody).not.toHaveProperty("paymentMethod");
  });

  it("deletes enrollments through the provider and recalculates the class capacity from remaining rows", async () => {
    const harness = renderStore(
      {
        role: "admin",
        email: "admin@example.com",
        name: "Admin",
      },
      {
        courses: mockCourses,
        classes: mockClasses,
        instructors: mocks.data.mockInstructors,
        trainingPaths: mocks.data.trainingPaths,
      } as Parameters<typeof AppStoreProvider>[0]["initialData"]
    );
    const initialClassCount = harness.store.classes.length;
    const payload = buildEnrollmentPayload(harness.store);
    const classBefore = harness.store.classes.find((item) => item.id === payload.classId);
    mocks.fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({ ok: true, enrollmentId: "enrollment-db-public-2", classId: payload.classId }),
        { status: 201, headers: { "Content-Type": "application/json" } },
      ),
    );

    await act(async () => {
      await harness.store.createEnrollment(payload);
    });

    await waitFor(() => expect(harness.store.classes).toHaveLength(initialClassCount));

    mocks.functionsConfigured = true;
    mocks.invokeFunction.mockResolvedValue(
      new Response(JSON.stringify({ ok: true, data: null }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    const enrollmentId = harness.store.enrollments[0]?.id;
    expect(enrollmentId).toBeDefined();

    await act(async () => {
      await harness.store.deleteEnrollment(enrollmentId!);
    });

    expect(mocks.invokeFunction).toHaveBeenCalledWith("admin-resources", {
      body: {
        resource: "enrollments",
        action: "delete",
        id: enrollmentId,
      },
      keepalive: true,
    });
    await waitFor(() => expect(harness.store.enrollments).toHaveLength(0));
    await waitFor(() =>
      expect(harness.store.classes.find((item) => item.id === payload.classId)).toMatchObject({
        filledSeats: classBefore?.filledSeats,
        availableSeats: classBefore?.availableSeats,
      })
    );
    expect(mocks.toastSuccess).toHaveBeenCalledWith("Inscrição excluída.");
  });

  it("deletes an admin-created enrollment in the same session using the server-issued id", async () => {
    mocks.functionsConfigured = true;
    const harness = renderStore(
      {
        role: "admin",
        email: "admin@example.com",
        name: "Admin",
      },
      {
        courses: mockCourses,
        classes: mockClasses,
        instructors: mocks.data.mockInstructors,
        trainingPaths: mocks.data.trainingPaths,
      } as Parameters<typeof AppStoreProvider>[0]["initialData"]
    );
    const payload = buildEnrollmentPayload(harness.store);

    mocks.invokeFunction.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true, data: { id: "enrollment-db-1" } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    await act(async () => {
      await harness.store.createEnrollmentAdmin({ ...payload, paymentMethod: "Pix" });
    });

    expect(harness.store.enrollments[0]?.id).toBe("enrollment-db-1");

    mocks.invokeFunction.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true, data: null }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    await act(async () => {
      await harness.store.deleteEnrollment("enrollment-db-1");
    });

    expect(mocks.invokeFunction).toHaveBeenCalledWith("admin-resources", {
      body: {
        resource: "enrollments",
        action: "delete",
        id: "enrollment-db-1",
      },
      keepalive: true,
    });
    await waitFor(() => expect(harness.store.enrollments).toHaveLength(0));
  });

  it("keeps the class seat counter in step with the server after enrollment changes", async () => {
    mocks.functionsConfigured = true;
    mocks.invokeFunction.mockImplementation(async () =>
      new Response(JSON.stringify({ ok: true, data: { id: "enrollment-db-1" } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    const harness = renderStore(
      { role: "admin", email: "admin@example.com", name: "Admin" },
      {
        classes: [{ ...mockClasses[0]!, manualFilledSeats: 0, filledSeats: 0, availableSeats: 30 }],
        enrollments: [{ ...mocks.data.mockEnrollments[0]!, status: "Pendente" }],
      } as Parameters<typeof AppStoreProvider>[0]["initialData"],
      false,
    );
    const enrollmentId = harness.store.enrollments[0]!.id;
    // O formulário da turma regrava manualFilledSeats: ele precisa ser o total do banco.
    const seats = () => {
      const item = harness.store.classes.find((entry) => entry.id === mockClasses[0]!.id)!;
      return [item.manualFilledSeats, item.filledSeats, item.availableSeats];
    };
    const changeStatus = (status: Enrollment["status"]) =>
      act(async () => {
        await harness.store.updateEnrollmentStatus(enrollmentId, status);
      });

    await changeStatus("Confirmada");
    expect(seats()).toEqual([1, 1, 29]);
    await changeStatus("Concluída");
    expect(seats()).toEqual([1, 1, 29]);
    await changeStatus("Cancelada");
    expect(seats()).toEqual([0, 0, 30]);

    const payload = buildEnrollmentPayload(harness.store);
    await act(async () => {
      await harness.store.createEnrollmentAdmin({ ...payload, classId: mockClasses[0]!.id, paymentMethod: "Pix" });
    });
    expect(seats()).toEqual([1, 1, 29]);
    await act(async () => {
      await harness.store.deleteEnrollment("enrollment-db-1");
    });
    expect(seats()).toEqual([0, 0, 30]);

    await changeStatus("Confirmada");
    mocks.invokeFunction.mockImplementation(async () =>
      new Response(JSON.stringify({ error: "Falhou" }), { status: 500, headers: { "Content-Type": "application/json" } }),
    );
    await act(async () => {
      await expect(harness.store.deleteEnrollment(enrollmentId)).rejects.toThrow();
    });
    expect(seats()).toEqual([1, 1, 29]);
  });

  describe("class form and the seat counter", () => {
    // Corpo de cada gravação de turma enviada à Edge Function.
    const classRequests = () =>
      mocks.invokeFunction.mock.calls
        .map(([, options]) => (options as { body: Record<string, unknown> }).body)
        .filter((body) => body.resource === "classes");

    function renderAdminClasses(serverRow: Record<string, unknown>) {
      mocks.functionsConfigured = true;
      mocks.invokeFunction.mockImplementation(async () =>
        new Response(JSON.stringify({ ok: true, data: serverRow }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );
      const harness = renderStore(
        { role: "admin", email: "admin@example.com", name: "Admin" },
        {
          courses: mockCourses,
          classes: [{ ...mockClasses[0]! }],
          enrollments: [],
        } as unknown as Parameters<typeof AppStoreProvider>[0]["initialData"],
        false,
      );
      let form: Record<string, unknown> = {};
      let editingId: string | null = null;
      const config = () =>
        buildResourceConfig("classes", harness.store, {
          search: "",
          editingId,
          form,
          setForm: (next) => { form = typeof next === "function" ? next(form) : next; },
          setEditingId: (next) => { editingId = next; },
          setValidationErrors: () => undefined,
          setOpen: () => undefined,
        });

      return {
        harness,
        open: (id: string) => act(async () => {
          config().onEdit!(harness.store.classes.find((item) => item.id === id) as never);
        }),
        fill: (values: Record<string, unknown>) => { form = { ...form, ...values }; },
        save: () => act(async () => { await config().onSave(); }),
        seats: (id: string) => {
          const item = harness.store.classes.find((entry) => entry.id === id)!;
          return [item.manualFilledSeats, item.filledSeats, item.availableSeats];
        },
      };
    }

    it("does not write the counter when only another field of an edited class changes", async () => {
      // O banco já tem 8: houve reservas depois que a tela carregou com 5.
      const admin = renderAdminClasses({ id: "class-1", vagas_preenchidas: 8 });

      await admin.open("class-1");
      admin.fill({ time: "14:00 às 18:00" });
      await admin.save();

      expect(classRequests()).toEqual([
        expect.objectContaining({ keepFilledSeats: true }),
      ]);
      // A versão anterior da função grava 0 sem o número: ele continua no payload.
      expect(classRequests()[0]!.payload).toMatchObject({ time: "14:00 às 18:00", manualFilledSeats: 5 });
      expect(admin.seats("class-1")).toEqual([8, 8, 22]);
    });

    it("does not zero the counter when the admin clears the field of an edited class", async () => {
      const admin = renderAdminClasses({ id: "class-1", vagas_preenchidas: 8 });

      await admin.open("class-1");
      admin.fill({ manualFilledSeats: "" });
      await admin.save();

      expect(classRequests()).toEqual([expect.objectContaining({ keepFilledSeats: true })]);
      expect(admin.seats("class-1")).toEqual([8, 8, 22]);
    });

    it("writes the counter when the admin changes it on an edited class", async () => {
      const admin = renderAdminClasses({ id: "class-1", vagas_preenchidas: 12 });

      await admin.open("class-1");
      admin.fill({ manualFilledSeats: "12" });
      await admin.save();

      expect(classRequests()[0]).not.toHaveProperty("keepFilledSeats");
      expect(classRequests()[0]!.payload).toMatchObject({ manualFilledSeats: 12 });
      expect(admin.seats("class-1")).toEqual([12, 12, 18]);
    });

    it("writes the typed counter for a new class and keeps it untouched on the next save", async () => {
      const admin = renderAdminClasses({ id: "class-new", vagas_preenchidas: 3 });

      admin.fill({
        courseId: "course-1",
        startDate: "2026-08-01",
        endDate: "2026-08-02",
        time: "09:00 às 17:00",
        modality: "Ao vivo online",
        status: "Inscrições abertas",
        totalSeats: "30",
        manualFilledSeats: "3",
      });
      await admin.save();

      expect(classRequests()[0]).not.toHaveProperty("keepFilledSeats");
      expect(classRequests()[0]!.payload).toMatchObject({ manualFilledSeats: 3 });
      expect(admin.seats("class-new")).toEqual([3, 3, 27]);

      await admin.open("class-new");
      admin.fill({ time: "14:00 às 18:00" });
      await admin.save();

      expect(classRequests()[1]).toMatchObject({ keepFilledSeats: true });
    });
  });

  it("upserts, duplicates, and deletes courses through exported store actions", async () => {
    const harness = renderStore();
    const initialCourseCount = harness.store.courses.length;

    await act(async () => {
      await harness.store.upsertCourse({ title: "Curso Teste Avançado" });
    });
    await waitFor(() => expect(harness.store.courses).toHaveLength(initialCourseCount + 1));

    expect(screen.getByTestId("course-count")).toHaveTextContent(String(initialCourseCount + 1));
    expect(harness.store.courses[0]).toMatchObject({
      id: "course-1782129600000",
      slug: "curso-teste-avancado",
      title: "Curso Teste Avançado",
      status: "Ativo",
    });

    await act(async () => {
      vi.setSystemTime(new Date("2026-06-22T12:00:00.001Z"));
      harness.store.duplicateCourse(harness.store.courses[0].id);
    });
    await waitFor(() => expect(harness.store.courses).toHaveLength(initialCourseCount + 2));

    expect(harness.store.courses[0]).toMatchObject({
      slug: "curso-teste-avancado-copia",
      title: "Curso Teste Avançado (Cópia)",
    });

    await act(async () => {
      await harness.store.deleteCourse(harness.store.courses[0].id);
    });
    await waitFor(() => expect(harness.store.courses).toHaveLength(initialCourseCount + 1));

    expect(harness.store.courses).toHaveLength(initialCourseCount + 1);
  });

  it("loads unpublished course content through the authorized admin read model", async () => {
    mocks.functionsConfigured = true;
    mocks.invokeFunction.mockResolvedValueOnce(
      new Response(JSON.stringify({
        ok: true,
        data: [{
          id: "content-private-1",
          curso_id: "course-1",
          hero_subtitle: "Rascunho privado",
          highlights: [],
          faq_items: [],
          sidebar: {},
          corporate_cta: {},
          testimonial_override: {},
          published: false,
          created_at: "2026-10-27T12:00:00.000Z",
          updated_at: "2026-10-27T12:00:00.000Z",
          deleted_at: null,
        }],
      }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    const harness = renderStore(undefined, {
      courses: mockCourses,
      coursePublicContents: [],
      trainingPaths: mocks.data.trainingPaths,
    } as Parameters<typeof AppStoreProvider>[0]["initialData"]);

    await act(async () => harness.store.refreshCoursePublicContents());

    expect(mocks.invokeFunction).toHaveBeenCalledWith("admin-resources", {
      body: { resource: "coursePublicContent", action: "list" },
    });
    await waitFor(() => expect(harness.store.coursePublicContents).toEqual([
      expect.objectContaining({
        id: "content-private-1",
        courseId: "course-1",
        heroSubtitle: "Rascunho privado",
        published: false,
      }),
    ]));
  });

  it("persists course public content and adopts the canonical database id", async () => {
    mocks.functionsConfigured = true;
    mocks.invokeFunction.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true, data: { id: "content-db-1" } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    const harness = renderStore(undefined, {
      courses: mockCourses,
      coursePublicContents: [],
      trainingPaths: mocks.data.trainingPaths,
    } as Parameters<typeof AppStoreProvider>[0]["initialData"]);

    await act(async () => {
      await harness.store.upsertCoursePublicContent({
        courseId: "course-1",
        heroSubtitle: "Subtítulo editorial",
        highlights: [{ title: "Aplicação", description: "Conteúdo prático" }],
        faqItems: [{ question: "Há certificado?", answer: "Sim." }],
        sidebar: { investmentLabel: "Investimento" },
        corporateCta: { primaryLabel: "Falar com consultor", primaryHref: "/contato" },
        testimonialOverride: null,
        published: true,
      });
    });

    expect(mocks.invokeFunction).toHaveBeenCalledWith("admin-resources", {
      body: {
        resource: "coursePublicContent",
        action: "upsert",
        payload: {
          courseId: "course-1",
          heroSubtitle: "Subtítulo editorial",
          highlights: [{ title: "Aplicação", description: "Conteúdo prático" }],
          faqItems: [{ question: "Há certificado?", answer: "Sim." }],
          sidebar: { investmentLabel: "Investimento" },
          corporateCta: { primaryLabel: "Falar com consultor", primaryHref: "/contato" },
          testimonialOverride: null,
          published: true,
        },
      },
    });
    await waitFor(() => expect(harness.store.coursePublicContents).toEqual([
      expect.objectContaining({ id: "content-db-1", courseId: "course-1", published: true }),
    ]));
  });

  it("sends the content version and stores the updated version after editing", async () => {
    mocks.functionsConfigured = true;
    mocks.invokeFunction.mockResolvedValueOnce(
      new Response(JSON.stringify({
        ok: true,
        data: { id: "content-1", updated_at: "2026-10-27T13:00:00.000Z" },
      }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    const existingContent = {
      id: "content-1",
      courseId: "course-1",
      updatedAt: "2026-10-27T12:00:00.000Z",
      heroSubtitle: "Versão anterior",
      highlights: [],
      faqItems: [],
      sidebar: {},
      corporateCta: {},
      testimonialOverride: null,
      published: false,
    };
    const harness = renderStore(undefined, {
      courses: mockCourses,
      coursePublicContents: [existingContent],
      trainingPaths: mocks.data.trainingPaths,
    } as Parameters<typeof AppStoreProvider>[0]["initialData"]);

    await act(async () => harness.store.upsertCoursePublicContent({
      ...existingContent,
      heroSubtitle: "Versão editada",
    }));

    expect(mocks.invokeFunction).toHaveBeenCalledWith("admin-resources", {
      body: expect.objectContaining({
        resource: "coursePublicContent",
        action: "upsert",
        payload: expect.objectContaining({ updatedAt: "2026-10-27T12:00:00.000Z" }),
      }),
    });
    await waitFor(() => expect(harness.store.coursePublicContents[0]).toMatchObject({
      heroSubtitle: "Versão editada",
      updatedAt: "2026-10-27T13:00:00.000Z",
    }));
  });

  it("does not mutate course public content when the Edge Function rejects", async () => {
    mocks.functionsConfigured = true;
    mocks.invokeFunction.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: false, error: "Payload editorial inválido." }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    );
    const harness = renderStore(undefined, {
      courses: mockCourses,
      coursePublicContents: [],
      trainingPaths: mocks.data.trainingPaths,
    } as Parameters<typeof AppStoreProvider>[0]["initialData"]);

    await act(async () => {
      await expect(harness.store.upsertCoursePublicContent({
        courseId: "course-1",
        heroSubtitle: null,
        highlights: [],
        faqItems: [],
        sidebar: {},
        corporateCta: {},
        testimonialOverride: null,
        published: false,
      })).rejects.toThrow("Payload editorial inválido.");
    });

    expect(harness.store.coursePublicContents).toEqual([]);
    expect(mocks.toastSuccess).not.toHaveBeenCalled();
  });

  it("rejects a successful remote response without a canonical content id", async () => {
    mocks.functionsConfigured = true;
    mocks.invokeFunction.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true, data: {} }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    const harness = renderStore(undefined, {
      courses: mockCourses,
      coursePublicContents: [],
      trainingPaths: mocks.data.trainingPaths,
    } as Parameters<typeof AppStoreProvider>[0]["initialData"]);

    await act(async () => {
      await expect(harness.store.upsertCoursePublicContent({
        courseId: "course-1",
        heroSubtitle: null,
        highlights: [],
        faqItems: [],
        sidebar: {},
        corporateCta: {},
        testimonialOverride: null,
        published: false,
      })).rejects.toThrow("Resposta inválida ao salvar o conteúdo público do curso.");
    });

    expect(harness.store.coursePublicContents).toEqual([]);
    expect(mocks.toastSuccess).not.toHaveBeenCalled();
  });

  it("preserves the full modalities array when creating and editing courses", async () => {
    mocks.functionsConfigured = true;
    mocks.invokeFunction.mockResolvedValue(
      new Response(JSON.stringify({ ok: true, data: null }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    const harness = renderStore();

    await act(async () => {
      await harness.store.upsertCourse({
        title: "Curso Multimodal",
        modality: "Presencial",
        modalities: ["Presencial", "Ao vivo online"],
      });
    });

    await waitFor(() =>
      expect(harness.store.courses[0]).toMatchObject({
        title: "Curso Multimodal",
        modality: "Presencial",
        modalities: ["Presencial", "Ao vivo online"],
      })
    );

    await act(async () => {
      await harness.store.upsertCourse({
        id: harness.store.courses[0].id,
        modalities: ["Gravado", "Ao vivo online"],
      });
    });

    await waitFor(() =>
      expect(harness.store.courses[0]).toMatchObject({
        modality: "Gravado",
        modalities: ["Gravado", "Ao vivo online"],
      })
    );

    expect(mocks.invokeFunction).toHaveBeenLastCalledWith("admin-resources", {
      body: {
        resource: "courses",
        action: "upsert",
        payload: expect.objectContaining({
          modality: "Gravado",
          modalities: ["Gravado", "Ao vivo online"],
        }),
      },
    });
  });

  it.each([
    { scenario: "create", payload: { title: "Curso que não deve entrar" } },
    { scenario: "update", payload: { id: "course-1", title: "Título que não deve persistir" } },
  ])("does not mutate the course collection when $scenario persistence rejects", async ({ payload }) => {
    mocks.functionsConfigured = true;
    mocks.invokeFunction.mockRejectedValueOnce(new Error("Falha de transporte sintética."));
    const harness = renderStore();
    const originalCourses = structuredClone(harness.store.courses);
    let rejected: unknown;

    await act(async () => {
      try {
        await harness.store.upsertCourse(payload);
      } catch (error) {
        rejected = error;
      }
    });

    expect(rejected).toEqual(new Error("Falha de transporte sintética."));
    expect(harness.store.courses).toEqual(originalCourses);
    expect(mocks.toastSuccess).not.toHaveBeenCalled();
  });

  it("shows exactly one actionable feedback when a course save receives a real 502 response", async () => {
    mocks.functionsConfigured = true;
    mocks.invokeFunction.mockResolvedValueOnce(
      new Response(JSON.stringify({
        ok: false,
        error: "Não foi possível conectar ao serviço do Supabase.",
      }), {
        status: 502,
        headers: { "content-type": "application/json" },
      })
    );

    render(
      h(
        AppStoreProvider,
        {
          initialSession: { role: "admin", email: "admin@example.com", name: "Admin" },
          initialData: {
            courses: mockCourses,
            trainingPaths: mocks.data.trainingPaths,
          } as Parameters<typeof AppStoreProvider>[0]["initialData"],
          bootstrapPublicData: false,
        },
        h(AdminResourcePage, { resource: "courses" })
      )
    );

    fireEvent.click(screen.getByRole("button", { name: "Editar item course-1" }));
    fireEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));

    await waitFor(() => {
      expect(mocks.invokeFunction).toHaveBeenCalledWith("admin-resources", expect.objectContaining({
        body: expect.objectContaining({ resource: "courses", action: "upsert" }),
      }));
      expect(mocks.toastError).toHaveBeenCalledTimes(1);
    });
    expect(mocks.toastError).toHaveBeenCalledWith(
      "Erro ao salvar: Não foi possível conectar ao serviço do Supabase."
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(mocks.toastSuccess).not.toHaveBeenCalled();
  });

  it("restores a deleted course at its original position when persistence rejects", async () => {
    mocks.functionsConfigured = true;
    const harness = renderStore(
      undefined,
      {
        courses: [
          mockCourses[0],
          { ...mockCourses[0], id: "course-2", slug: "curso-dois", title: "Curso Dois" },
        ],
        trainingPaths: mocks.data.trainingPaths,
      } as Parameters<typeof AppStoreProvider>[0]["initialData"]
    );
    const originalCourses = structuredClone(harness.store.courses);
    const targetId = originalCourses[1]!.id;
    mocks.invokeFunction.mockRejectedValueOnce(new Error("Falha de transporte sintética."));
    let rejected: unknown;

    await act(async () => {
      try {
        await harness.store.deleteCourse(targetId);
      } catch (error) {
        rejected = error;
      }
    });

    expect(rejected).toEqual(new Error("Falha de transporte sintética."));
    expect(harness.store.courses).toEqual(originalCourses);
    expect(harness.store.courses.map((course) => course.id)).toEqual(
      originalCourses.map((course) => course.id)
    );
    expect(mocks.toastSuccess).not.toHaveBeenCalled();
  });

  it("exposes derived course and dashboard hooks through the provider", async () => {
    let store: Store | undefined;
    render(
      h(
        AppStoreProvider,
        null,
        h(StoreProbe, { onStore: (value: Store) => { store = value; } }),
        h(CourseProbe, { slug: "curso-derivado" }),
        h(DashboardProbe)
      )
    );

    await waitFor(() => expect(store).toBeDefined());
    await act(async () => {
      await store!.upsertCourse({ title: "Curso Derivado" });
    });

    await waitFor(() => expect(screen.getByTestId("course-title")).toHaveTextContent("Curso Derivado"));
    expect(Number(screen.getByTestId("lead-chart-count").textContent)).toBeGreaterThanOrEqual(0);
    expect(Number(screen.getByTestId("revenue-chart-count").textContent)).toBeGreaterThanOrEqual(0);
    expect(Number(screen.getByTestId("modality-chart-count").textContent)).toBeGreaterThanOrEqual(0);
  });

  // REC-204 Fase B: a hidratação otimista a partir de um token HMAC em
  // localStorage foi removida (D2 — sem localStorage). A sessão admin passa a
  // vir exclusivamente do `initialSession` server-side (cookie SSR) e da
  // revalidação via GET /api/auth/session. Os dois testes de "optimistic token"
  // e "preserve admin-resources token during sync" foram removidos com o
  // caminho HMAC.

  it("clears the optimistic session when the server reports expiration", async () => {
    const session: CurrentSession = {
      role: "admin",
      email: "expired@example.com",
      name: "Expired User",
    };
    mocks.fetchMock.mockResolvedValue(new Response(null, { status: 401 }));

    const harness = renderStore(session);

    await waitFor(() => expect(harness.store.currentSession).toBeNull());
    expect(screen.getByTestId("session-email")).toHaveTextContent("none");
  });

  it("keeps an explicit initial session when stored state has another session", async () => {
    const initialSession: CurrentSession = {
      role: "admin",
      email: "initial@example.com",
      name: "Initial User",
    };
    window.localStorage.setItem(
      "rhcursos-demo-store-v4",
      JSON.stringify({
        courses: [mockCourses[0]],
        classes: [mockClasses[0]],
        students: [],
        instructors: [],
        leads: [],
        enrollments: [],
        blogPosts: [],
        testimonials: [],
        currentSession: {
          role: "admin",
          email: "stored@example.com",
          name: "Stored User",
        },
      })
    );

    const harness = renderStore(initialSession);

    expect(harness.store.currentSession).toEqual(initialSession);
  });

  it("starts with an empty catalog (no mock fallback) when no initial data is provided", async () => {
    const harness = renderStore();

    expect(harness.store.courses).toEqual([]);
    expect(harness.store.classes).toEqual([]);
    expect(harness.store.instructors).toEqual([]);
    expect(harness.store.blogPosts).toEqual([]);
    expect(harness.store.courseCategories).toEqual([]);
  });

  it("never surfaces known mock-public-data course slugs when the catalog bootstraps empty (Story 16.1, AC9)", async () => {
    const { mockCatalog } = await import("@/lib/mock-public-data");
    const knownMockSlugs = mockCatalog.courses.map((course) => course.slug);
    expect(knownMockSlugs).toContain("nova-lei-de-licitacoes-na-pratica-lei-14133-21");

    const harness = renderStore();
    const renderedSlugs = harness.store.courses.map((course) => course.slug);

    expect(renderedSlugs).toEqual([]);
    expect(renderedSlugs.some((slug) => knownMockSlugs.includes(slug))).toBe(false);
  });

  it("uses courseCategories from the initial catalog data when provided", async () => {
    const harness = renderStore(undefined, { courseCategories: ["Auditoria", "Compliance"] });

    expect(harness.store.courseCategories).toEqual(["Auditoria", "Compliance"]);
  });

  it("ignores a non-array courseCategories value in the initial catalog data", async () => {
    const fallback = renderStore().store.courseCategories;
    const harness = renderStore(undefined, {
      courseCategories: "not-an-array" as unknown as string[],
    });

    expect(harness.store.courseCategories).toEqual(fallback);
  });
});
