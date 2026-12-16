import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { render, screen } from "@/__tests__/utils";
import { HomePage } from "@/views/public/Home";

const mocks = vi.hoisted(() => ({
  store: {
    classes: [] as Array<Record<string, unknown>>,
    courses: [] as Array<Record<string, unknown>>,
    trainingPaths: [] as Array<Record<string, unknown>>
  }
}));

vi.mock("next/image", () => ({
  default: ({ priority: _priority, alt = "", ...props }: React.ImgHTMLAttributes<HTMLImageElement> & { priority?: boolean }) => (
    <img alt={alt} {...props} />
  )
}));

vi.mock("@/lib/router-compat", () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => <a href={to}>{children}</a>
}));

vi.mock("@/lib/app-store", () => ({
  useAppStore: () => mocks.store
}));

const course = {
  id: "course-real",
  slug: "curso-real",
  title: "eSocial na prática",
  pathId: "path-dp",
  pathName: "Departamento Pessoal",
  category: "Departamento Pessoal",
  modality: "Gravado",
  modalities: ["Gravado"],
  durationLabel: "16h",
  durationHours: 16,
  level: "Intermediário",
  price: 1000,
  shortDescription: "Curso de exemplo para teste.",
  fullDescription: "Conteúdo do curso.",
  targetAudience: [],
  objectives: [],
  benefits: [],
  modules: [],
  instructorId: "instructor-1",
  image: "/course.jpg",
  rating: 0,
  studentsCount: 0,
  status: "Ativo",
  featured: false,
  nextClassId: "class-real"
};

const trainingClass = {
  id: "class-real",
  courseId: course.id,
  startDate: "2026-12-10T12:00:00.000Z",
  endDate: "2026-12-11T12:00:00.000Z",
  time: "09:00 às 18:00",
  modality: "Gravado",
  location: "Plataforma digital",
  instructorId: "instructor-1",
  totalSeats: 30,
  filledSeats: 5,
  availableSeats: 25,
  status: "Inscrições abertas",
  price: 1000,
  notes: ""
};

describe("HomePage", () => {
  afterEach(() => vi.useRealTimers());
  beforeEach(() => {
    mocks.store.courses = [];
    mocks.store.classes = [];
    mocks.store.trainingPaths = [];
  });

  it("mantém um único H1 e CTAs reais da jornada pública", () => {
    render(<HomePage />);

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Ver próximas turmas" })).toHaveAttribute("href", "/agenda");
    expect(screen.getByRole("link", { name: "Treinamento para equipes" })).toHaveAttribute("href", "/in-company");
    expect(screen.getByRole("link", { name: "Fale com um especialista" })).toHaveAttribute(
      "href",
      "/falar-com-especialista"
    );
  });

  it("trata catálogo vazio sem inventar oferta, métricas ou depoimentos", () => {
    render(<HomePage />);

    expect(screen.getByText("Nenhuma turma aberta no momento.")).toBeInTheDocument();
    expect(screen.queryByText(/0 cursos em 0 trilhas/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/\+320|96%|CIAMA|TRF1|CBTU/i)).not.toBeInTheDocument();
  });

  it("exibe modalidade gravada e ignora turma órfã do catálogo", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-01T12:00:00.000Z"));
    mocks.store.courses = [course];
    mocks.store.classes = [
      trainingClass,
      { ...trainingClass, id: "class-orphan", courseId: "missing-course", modality: "Ao vivo online" }
    ];
    mocks.store.trainingPaths = [{ id: "path-dp" }];

    render(<HomePage />);

    expect(screen.getByText("Gravado")).toBeInTheDocument();
    expect(screen.getByText(/1 curso em 1 trilha/i)).toBeInTheDocument();
    expect(screen.queryByText("Online ao vivo")).not.toBeInTheDocument();
  });

  it("flexiona o resumo quando há um curso sem trilha disponível", () => {
    mocks.store.courses = [course];

    render(<HomePage />);

    expect(screen.getByText("1 curso disponível")).toBeInTheDocument();
  });
});
