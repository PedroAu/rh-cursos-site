import { act, fireEvent, render, screen, within } from "@/__tests__/utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AgendaPage } from "@/views/public/Agenda";

const mocks = vi.hoisted(() => ({
  params: new URLSearchParams(),
  setSearchParams: vi.fn()
}));

const course = {
  id: "course-1",
  slug: "licitacoes-praticas",
  title: "Licitações Práticas",
  pathName: "Licitações e Contratos",
  category: "Licitações e Contratos",
  modality: "Ao vivo online",
  modalities: ["Ao vivo online"],
  durationLabel: "16h",
  price: 1200
};

const classFixture = {
  id: "class-1",
  courseId: "course-1",
  startDate: "2026-11-10",
  endDate: "2026-11-11",
  time: "09:00 às 18:00",
  location: "Online ao vivo",
  modality: "Ao vivo online",
  status: "Inscrições abertas",
  totalSeats: 30,
  filledSeats: 5,
  availableSeats: 25,
  instructorId: "instructor-1",
  price: 1200
};

const store = {
  courses: [course],
  classes: [classFixture, { ...classFixture, id: "class-2", time: "19:00 às 22:00" }],
  instructors: [{ id: "instructor-1", name: "Ana Souza" }]
};

vi.mock("@/lib/router-compat", () => ({
  Link: ({ to, children, ...props }: { to: string; children: React.ReactNode }) => <a href={to} {...props}>{children}</a>,
  useSearchParams: () => [mocks.params, mocks.setSearchParams]
}));

vi.mock("@/lib/app-store", () => ({ useAppStore: () => store }));

const originalClasses = store.classes;

describe("AgendaPage", () => {
  beforeEach(() => {
    // As turmas da fixture são de novembro/2026. Fixe o relógio antes delas
    // para testar busca/calendário sem depender da data de execução da suíte.
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-01T12:00:00.000Z"));
    mocks.params = new URLSearchParams();
    mocks.setSearchParams.mockReset();
  });

  afterEach(() => {
    store.classes = originalClasses;
    vi.useRealTimers();
  });

  it("faz busca sem acento e anuncia a contagem", () => {
    mocks.params = new URLSearchParams("q=licitacoes");
    render(<AgendaPage />);

    expect(screen.getByText(/2 turmas encontradas/i)).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { name: /Licitações Práticas/i })).toHaveLength(2);
  });

  it("adota a URL quando o histórico muda sem regravar o filtro anterior", () => {
    mocks.params = new URLSearchParams("q=licitacoes");
    const { rerender } = render(<AgendaPage />);
    const search = screen.getByRole("searchbox", { name: /Buscar por curso/i });

    fireEvent.change(search, { target: { value: "digitação local" } });
    mocks.params = new URLSearchParams("q=historico");
    rerender(<AgendaPage />);
    act(() => vi.advanceTimersByTime(400));

    expect(search).toHaveValue("historico");
    expect(mocks.setSearchParams).not.toHaveBeenCalled();
  });

  it("expõe calendário semântico e torna todas as turmas do dia acionáveis", () => {
    mocks.params = new URLSearchParams("view=calendario");
    render(<AgendaPage />);

    const grid = screen.getByRole("grid", { name: /Agenda de novembro de 2026/i });
    expect(within(grid).getAllByRole("columnheader")).toHaveLength(7);
    expect(within(grid).getByRole("gridcell", { name: /10 de novembro, 2 turmas/i })).toBeInTheDocument();
    const links = within(grid).getAllByRole("link", { name: /Licitações Práticas/i });
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute("href", "/cursos/licitacoes-praticas?classId=class-1");
    expect(screen.getByRole("button", { name: "Calendário" })).toHaveAttribute("aria-pressed", "true");
  });

  it("mostra a turma híbrida nos filtros Presencial e Online", () => {
    store.classes = [{ ...classFixture, modality: "Híbrido", location: "Rio de Janeiro - RJ" }];

    for (const mode of ["Presencial", "Online"]) {
      mocks.params = new URLSearchParams(`mode=${mode}`);
      const { unmount } = render(<AgendaPage />);

      expect(screen.getByText(/1 turma encontrada/i)).toBeInTheDocument();
      expect(screen.getAllByText("Presencial e online").length).toBeGreaterThan(0);
      expect(screen.getAllByText("Rio de Janeiro · RJ").length).toBeGreaterThan(0);
      unmount();
    }
  });

  it("usa a carga da turma e, na falta dela, a do curso", () => {
    store.classes = [
      { ...classFixture, durationHours: 12 } as typeof classFixture,
      { ...classFixture, id: "class-2", time: "19:00 às 22:00" }
    ];
    render(<AgendaPage />);

    expect(screen.getByText("09:00 às 18:00 · 12h")).toBeInTheDocument();
    expect(screen.getByText("19:00 às 22:00 · 16h")).toBeInTheDocument();
  });
});
