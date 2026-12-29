import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { render, screen, waitFor } from "@/__tests__/utils";
import { CourseDetailPage } from "@/views/public/CourseDetail";

const mocks = vi.hoisted(() => ({
  pathSlug: "curso-teste",
  params: new URLSearchParams("checkout=1"),
  setSearchParams: vi.fn(),
  navigate: vi.fn(),
  trackEvent: vi.fn(),
  toastMessage: vi.fn()
}));

const mockStore = {
  courses: [
    {
      id: "course-1",
      slug: "curso-teste",
      title: "Curso Teste",
      pathId: "path-1",
      pathName: "Departamento Pessoal",
      modality: "Ao vivo online",
      durationLabel: "16h",
      durationHours: 16,
      level: "Básico",
      fullDescription: "Descricao completa do curso teste.",
      shortDescription: "Resumo",
      targetAudience: ["Analistas", "Gestores"],
      rating: 4.8,
      studentsCount: 120,
      benefits: ["Beneficio 1", "Beneficio 2", "Beneficio 3"],
      objectives: ["Objetivo 1", "Objetivo 2"],
      modules: [
        {
          title: "Modulo 1",
          description: "Descricao do modulo 1",
          topics: ["Topico A", "Topico B"],
          duration: "8h"
        }
      ],
      price: 1290,
      image: "/images/hero-rh-cursos.jpg",
      instructorId: "inst-1",
      status: "Ativo",
      featured: false,
      nextClassId: "class-1"
    }
  ],
  classes: [
    {
      id: "class-1",
      courseId: "course-1",
      startDate: "2099-08-12",
      endDate: "2099-08-13",
      time: "19:00 às 22:00",
      location: "Online ao vivo",
      modality: "Ao vivo online",
      status: "Inscrições abertas",
      totalSeats: 20,
      filledSeats: 10,
      availableSeats: 10,
      instructorId: "inst-1",
      price: 1290,
      notes: ""
    }
  ],
  instructors: [
    {
      id: "inst-1",
      name: "Instrutor Teste",
      email: "instrutor@empresa.com",
      phone: "61999990000",
      specialty: "Departamento Pessoal",
      bio: "Especialista em rotinas trabalhistas.",
      courseIds: ["course-1"],
      rating: 4.9,
      avatar: "IT",
      status: "Ativo"
    }
  ],
  coursePublicContents: [],
  testimonials: [],
  createEnrollment: vi.fn()
};

vi.mock("@/lib/router-compat", () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => <a href={to}>{children}</a>,
  useLocation: () => ({ pathname: "/cursos/curso-teste", search: "?checkout=1", state: null }),
  useNavigate: () => mocks.navigate,
  useParams: () => ({ slug: mocks.pathSlug }),
  useSearchParams: () => [mocks.params, mocks.setSearchParams]
}));

vi.mock("sonner", () => ({
  toast: {
    message: mocks.toastMessage
  }
}));

vi.mock("next/image", () => ({
  default: ({ alt, src }: { alt: string; src: string }) => <img alt={alt} src={src} />
}));

vi.mock("framer-motion", () => ({
  motion: new Proxy(
    {},
    {
      get: () => ({ children, ...props }: { children?: React.ReactNode }) => <div {...props}>{children}</div>
    }
  ),
  useReducedMotion: () => true
}));

vi.mock("@/lib/analytics", () => ({
  trackEvent: mocks.trackEvent
}));

vi.mock("@/lib/app-store", () => ({
  useAppStore: () => mockStore
}));

vi.mock("@/components/agenda/class-card", () => ({
  ClassCard: ({ course }: { course: { title: string } }) => <div>Turma de {course.title}</div>
}));

vi.mock("@/components/common/testimonial-card", () => ({
  TestimonialCard: () => <div>Depoimento</div>
}));

describe("CourseDetailPage", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  beforeEach(() => {
    mockStore.classes = [
      {
        id: "class-1",
        courseId: "course-1",
        startDate: "2099-08-12",
        endDate: "2099-08-13",
        time: "19:00 às 22:00",
        location: "Online ao vivo",
        modality: "Ao vivo online",
        status: "Inscrições abertas",
        totalSeats: 20,
        filledSeats: 10,
        availableSeats: 10,
        instructorId: "inst-1",
        price: 1290,
        notes: ""
      }
    ];
    mocks.params = new URLSearchParams("checkout=1");
    mocks.setSearchParams.mockReset();
    mocks.setSearchParams.mockImplementation((next: URLSearchParams | Record<string, string>) => {
      mocks.params = next instanceof URLSearchParams ? next : new URLSearchParams(next);
    });
    mocks.navigate.mockReset();
    mocks.trackEvent.mockReset();
    mocks.toastMessage.mockReset();
  });

  it("redireciona o deeplink legado ?checkout=1 para a rota dedicada de checkout", async () => {
    render(<CourseDetailPage initialCheckout />);

    await waitFor(() => {
      expect(mocks.navigate).toHaveBeenCalledWith("/cursos/curso-teste/checkout?classId=class-1", {
        replace: true,
      });
    });
  });

  it("envia o usuario para a rota dedicada ao clicar no CTA de inscrição", async () => {
    const user = userEvent.setup();
    mocks.params = new URLSearchParams("");

    render(<CourseDetailPage />);

    await user.click(screen.getByRole("button", { name: /enviar pré-inscrição/i }));

    expect(mocks.navigate).toHaveBeenCalledWith("/cursos/curso-teste/checkout?classId=class-1");
  });

  it("captures the timestamp before a fast CTA navigation when the page effect has not supplied it", async () => {
    const user = userEvent.setup();
    const attribution = {
      classId: "class-1", utm_campaign: "D2026-05", utm_source: "linkedin",
      utm_medium: "organic_social", utm_content: "L01",
    };
    render(<CourseDetailPage attribution={attribution} />);
    await user.click(screen.getByRole("button", { name: /enviar pré-inscrição/i }));

    const href = mocks.navigate.mock.calls[0]?.[0] as string;
    const query = new URL(href, "https://rhcursos.test").searchParams;
    for (const [key, value] of Object.entries(attribution)) expect(query.get(key)).toBe(value);
    expect(query.get("rh_attribution_at")).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("classifica a solicitação do programa PDF como CTA, não como lead persistido", async () => {
    const user = userEvent.setup();
    mocks.params = new URLSearchParams("");

    render(<CourseDetailPage />);

    await user.click(screen.getByRole("button", { name: /solicitar programa/i }));

    expect(mocks.trackEvent).toHaveBeenCalledWith("inscricao_cta", {
      course: "curso-teste",
      origin: "program_pdf_request"
    });
    expect(mocks.trackEvent.mock.calls.filter(([event]) => event === "generate_lead")).toHaveLength(0);
    expect(mocks.navigate).toHaveBeenCalledWith("/falar-com-especialista");
  });

  it("exibe o contador persistido de alunos como prova social", () => {
    mocks.params = new URLSearchParams("");

    render(<CourseDetailPage />);

    expect(screen.getByText("120 alunos")).toBeInTheDocument();
  });

  it("uses the course price when the selected class price is zero", () => {
    mockStore.classes[0]!.price = 0;
    mocks.params = new URLSearchParams("");

    render(<CourseDetailPage />);

    expect(screen.getByText(/R\$\s*1\.290,00/)).toBeInTheDocument();
    expect(screen.queryByText(/R\$\s*0,00/)).not.toBeInTheDocument();
  });

  it("mantém a data civil da turma sem recuar um dia por causa do fuso", () => {
    vi.stubEnv("TZ", "America/Sao_Paulo");
    mocks.params = new URLSearchParams("");

    render(<CourseDetailPage />);

    expect(screen.getByText("12–13 Ago 2099")).toBeInTheDocument();
  });

  it("mantém a página disponível quando a turma não possui data final", () => {
    mockStore.classes = [{ ...mockStore.classes[0], endDate: "" }];
    mocks.params = new URLSearchParams("");

    render(<CourseDetailPage />);

    expect(screen.getAllByText("12 Ago 2099")).not.toHaveLength(0);
  });

  it("mostra uma única data quando a turma começa e termina no mesmo dia", () => {
    mockStore.classes = [{ ...mockStore.classes[0], endDate: mockStore.classes[0]!.startDate }];
    mocks.params = new URLSearchParams("");

    render(<CourseDetailPage />);

    expect(screen.getAllByText("12 Ago 2099")).not.toHaveLength(0);
    expect(screen.queryByText(/12–12/)).not.toBeInTheDocument();
  });

  it("mostra CTA de interesse quando não há turma aberta", async () => {
    mockStore.classes = [];
    mocks.params = new URLSearchParams("");

    render(<CourseDetailPage />);

    expect(screen.getByText("Sem turma aberta")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /manifestar interesse/i })).toHaveAttribute(
      "href",
      "/falar-com-especialista"
    );
  });

  it("exibe turma esgotada sem oferecer pré-inscrição", () => {
    mockStore.classes = [{ ...mockStore.classes[0], availableSeats: 0, filledSeats: 20, totalSeats: 20 }];
    mocks.params = new URLSearchParams("");

    render(<CourseDetailPage />);

    expect(screen.getAllByText("Esgotada")).not.toHaveLength(0);
    expect(screen.getByText("Turma esgotada")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /enviar pré-inscrição/i })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /manifestar interesse/i })).toHaveAttribute("href", "/falar-com-especialista");
  });

  it("mostra uma turma em breve e direciona para manifestação de interesse", () => {
    mockStore.classes = [{ ...mockStore.classes[0], status: "Em breve" }];
    mocks.params = new URLSearchParams("");

    render(<CourseDetailPage />);

    expect(screen.getAllByText("Turma nova")).not.toHaveLength(0);
    expect(screen.getByRole("link", { name: /manifestar interesse/i })).toBeInTheDocument();
  });

  it("mostra o nível do curso e não exibe rating público", () => {
    mocks.params = new URLSearchParams("");

    render(<CourseDetailPage />);

    expect(screen.getByText("Nível Básico")).toBeInTheDocument();
    expect(screen.queryByText(/Avaliação média/i)).not.toBeInTheDocument();
  });

  describe("prova social sem dado fabricado [Épica 17 · Story 17.2]", () => {
    const originalCourse = mockStore.courses[0];
    const originalTestimonials = mockStore.testimonials;

    beforeEach(() => {
      mocks.params = new URLSearchParams("");
    });

    afterEach(() => {
      mockStore.courses = [originalCourse];
      mockStore.testimonials = originalTestimonials;
    });

    it("não exibe depoimento fabricado quando não há override nem avaliação real vinculada ao curso", () => {
      mockStore.testimonials = [];

      render(<CourseDetailPage />);

      expect(screen.queryByText("Mariana Ferreira")).not.toBeInTheDocument();
      expect(screen.queryByText("Prefeitura de Campinas")).not.toBeInTheDocument();
      expect(screen.queryByRole("heading", { name: /depoimento/i })).not.toBeInTheDocument();
    });

    it("oculta os chips de avaliação e de alunos quando o curso não tem métrica real", () => {
      mockStore.courses = [{ ...originalCourse, rating: 0, studentsCount: 0 }];

      render(<CourseDetailPage />);

      expect(screen.queryByText(/Avaliação média/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/^\d+ alunos$/i)).not.toBeInTheDocument();
      expect(screen.getByText("1 turmas abertas")).toBeInTheDocument();
    });

    it("descreve o chip de turmas como 'turmas abertas', nunca 'turmas ministradas'", () => {
      render(<CourseDetailPage />);

      expect(screen.queryByText(/turmas ministradas/i)).not.toBeInTheDocument();
      expect(screen.getByText("1 turmas abertas")).toBeInTheDocument();
    });
  });

  it("nunca cruza benefits[i] com objectives[i] de comprimento diferente nos destaques [higiene]", () => {
    // Fixture já tem 3 benefits e apenas 2 objectives (comprimentos diferentes de propósito).
    mocks.params = new URLSearchParams("");

    render(<CourseDetailPage />);

    expect(screen.getByText("Beneficio 1")).toBeInTheDocument();
    expect(screen.getByText("Beneficio 3")).toBeInTheDocument();
    // A descrição nunca deve ser um objetivo de índice descasado — usa o resumo do curso.
    expect(screen.queryByText("Objetivo 1")).not.toBeInTheDocument();
    expect(screen.queryByText("Objetivo 2")).not.toBeInTheDocument();
  });

  it("leva cursos com página de vendas própria às turmas, sem pré-inscrição", () => {
    mocks.params = new URLSearchParams();
    const original = mockStore.courses[0];
    mockStore.courses[0] = { ...original, slug: "departamento-pessoal-do-zero" };
    mocks.pathSlug = "departamento-pessoal-do-zero";
    try {
      render(<CourseDetailPage />);
      expect(screen.getByRole("link", { name: /Escolher turma/ })).toHaveAttribute(
        "href",
        "/lp/departamento-pessoal-do-zero/#turmas"
      );
      expect(screen.queryByRole("button", { name: "Enviar pré-inscrição" })).not.toBeInTheDocument();
    } finally {
      mockStore.courses[0] = original;
      mocks.pathSlug = "curso-teste";
    }
  });

  it("não mostra horas por módulo e usa a carga da turma selecionada", () => {
    mocks.params = new URLSearchParams();
    const original = mockStore.classes[0];
    mockStore.classes[0] = {
      ...original,
      modality: "Híbrido",
      location: "Brasília - DF",
      durationHours: 12
    } as typeof original;
    try {
      render(<CourseDetailPage />);
      expect(screen.getByText("Modulo 1")).toBeInTheDocument();
      expect(screen.queryByText("8h")).not.toBeInTheDocument();
      expect(screen.getByText("1 módulo · 12h")).toBeInTheDocument();
      expect(screen.getAllByText(/Presencial e online · Brasília - DF/).length).toBeGreaterThan(0);
    } finally {
      mockStore.classes[0] = original;
    }
  });

  it("na formação com página própria, avisa que o programa é o da carga completa", () => {
    mocks.params = new URLSearchParams();
    const originalCourse = mockStore.courses[0];
    const originalClass = mockStore.classes[0];
    mockStore.courses[0] = { ...originalCourse, slug: "departamento-pessoal-do-zero" };
    mockStore.classes[0] = { ...originalClass, durationHours: 24 } as typeof originalClass;
    mocks.pathSlug = "departamento-pessoal-do-zero";
    try {
      render(<CourseDetailPage />);
      expect(screen.getByText(`1 módulo · ${originalCourse.durationLabel}`)).toBeInTheDocument();
      expect(screen.getByText(/Na turma de 24h, confirme o programa e o certificado com a equipe/)).toBeInTheDocument();
    } finally {
      mockStore.courses[0] = originalCourse;
      mockStore.classes[0] = originalClass;
      mocks.pathSlug = "curso-teste";
    }
  });

  it("mostra o instrutor da turma selecionada, não o de outra turma do curso", () => {
    mocks.params = new URLSearchParams();
    const original = mockStore.classes[0];
    const instructor = mockStore.instructors[0];
    mockStore.classes[0] = { ...original, instructorId: "inst-2" };
    mockStore.instructors.push({ ...instructor, id: "inst-2", name: "Instrutor da Turma" });
    try {
      render(<CourseDetailPage />);
      expect(screen.getAllByText("Instrutor da Turma").length).toBeGreaterThan(0);
      expect(screen.queryByText("Instrutor Teste")).not.toBeInTheDocument();
    } finally {
      mockStore.classes[0] = original;
      mockStore.instructors.pop();
    }
  });
});
