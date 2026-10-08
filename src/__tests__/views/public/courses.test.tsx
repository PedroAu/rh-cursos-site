import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, fireEvent, render, screen } from "@/__tests__/utils";
import { CoursesPage } from "@/views/public/Courses";

const mocks = vi.hoisted(() => ({
  params: new URLSearchParams(),
  setSearchParams: vi.fn()
}));

const mockStore = {
  courses: [
    {
      id: "course-open",
      slug: "curso-com-turma",
      title: "eSocial Leiaute 1.3",
      pathId: "path-1",
      pathName: "Departamento Pessoal",
      category: "Departamento Pessoal",
      modality: "Ao vivo online",
      modalities: ["Ao vivo online"],
      durationLabel: "16h",
      shortDescription: "Resumo do curso com turma.",
      price: 1290,
      image: "/images/curso-com-turma.jpg",
      status: "Ativo"
    },
    {
      id: "course-no-class",
      slug: "curso-sem-turma",
      title: "DP na Prática (CLT)",
      pathId: "path-2",
      pathName: "Gestão Pública",
      category: "Gestão Pública",
      modality: "Híbrido",
      modalities: ["Híbrido"],
      durationLabel: "20h",
      shortDescription: "Resumo do curso sem turma.",
      price: 1490,
      image: "/images/curso-sem-turma.jpg",
      status: "Destaque"
    },
    {
      id: "course-hidden",
      slug: "curso-oculto",
      title: "Curso oculto",
      pathId: "path-3",
      pathName: "Liderança",
      category: "Liderança",
      modality: "Presencial",
      modalities: ["Presencial"],
      durationLabel: "12h",
      shortDescription: "Resumo do curso oculto.",
      price: 990,
      image: "/images/curso-oculto.jpg",
      status: "Rascunho"
    }
  ],
  classes: [
    {
      id: "class-open",
      courseId: "course-open",
      startDate: "2099-08-20",
      endDate: "2099-08-21",
      time: "19:00 às 22:00",
      location: "Online ao vivo",
      modality: "Ao vivo online",
      status: "Inscrições abertas",
      totalSeats: 20,
      filledSeats: 5,
      availableSeats: 15,
      instructorId: "inst-1",
      price: 1290
    }
  ]
};

vi.mock("@/lib/router-compat", () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => <a href={to}>{children}</a>,
  useSearchParams: () => [mocks.params, mocks.setSearchParams]
}));

vi.mock("@/hooks/use-simulated-loading", () => ({
  useSimulatedLoading: () => false
}));

vi.mock("@/lib/app-store", () => ({
  useAppStore: () => mockStore
}));

describe("CoursesPage", () => {
  beforeEach(() => {
    mocks.params = new URLSearchParams();
    mocks.setSearchParams.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
    mockStore.courses.splice(3);
  });

  it("lista curso elegível mesmo sem turma aberta e oculta curso não elegível", () => {
    render(<CoursesPage />);

    expect(screen.getByText("Curso de eSocial Leiaute 1.3")).toBeInTheDocument();
    expect(screen.getByText("Curso de Departamento Pessoal na Prática (CLT)")).toBeInTheDocument();
    expect(screen.getByText("Sem turma aberta")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Curso de eSocial Leiaute 1.3" })).toHaveAttribute("href", "/cursos/curso-com-turma");
    expect(screen.getByRole("link", { name: "Curso de Departamento Pessoal na Prática (CLT)" })).toHaveAttribute("href", "/cursos/curso-sem-turma");
    expect(screen.getByRole("link", { name: /ver detalhes/i })).toHaveAttribute("href", "/cursos/curso-sem-turma");
    expect(screen.getByRole("link", { name: /ver turma/i })).toHaveAttribute("href", "/cursos/curso-com-turma");
    expect(screen.queryByText("Curso oculto")).not.toBeInTheDocument();
  });

  it("busca sem acento e anuncia a contagem filtrada", () => {
    mocks.params = new URLSearchParams("q=pratica");
    render(<CoursesPage />);

    expect(screen.getByText("Curso de Departamento Pessoal na Prática (CLT)")).toBeInTheDocument();
    expect(screen.queryByText("Curso de eSocial Leiaute 1.3")).not.toBeInTheDocument();
    expect(screen.getByText((_, element) => element?.textContent === "1 de 2 cursos")).toBeInTheDocument();
  });

  it("grava a busca na URL após o debounce", () => {
    vi.useFakeTimers();
    render(<CoursesPage />);
    fireEvent.change(screen.getByRole("searchbox", { name: "Buscar no catálogo" }), { target: { value: "esocial" } });

    act(() => vi.advanceTimersByTime(400));

    const nextParams = mocks.setSearchParams.mock.calls.at(-1)?.[0] as URLSearchParams;
    expect(nextParams.get("q")).toBe("esocial");
  });

  it("pagina o catálogo e preserva a navegação por URL", () => {
    mockStore.courses.push(
      ...Array.from({ length: 8 }, (_, index) => ({
        ...mockStore.courses[0],
        id: `course-extra-${index}`,
        slug: `course-extra-${index}`,
        title: `Curso Extra ${index}`
      }))
    );
    render(<CoursesPage />);

    expect(screen.getByRole("navigation", { name: "Paginação do catálogo" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Próxima página" }));
    const nextParams = mocks.setSearchParams.mock.calls.at(-1)?.[0] as URLSearchParams;
    expect(nextParams.get("page")).toBe("2");
  });
});
