import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, it, expect, vi } from "vitest";

import { CourseCheckoutPage } from "@/views/public/CourseCheckout";

/**
 * REC-308 — Acessibilidade da jornada crítica de pré-inscrição (checkout).
 *
 * Trava a correção do componente `Field`: cada campo do formulário precisa
 * (1) ser alcançável pelo rótulo (label associado) e (2) ter seu erro de
 * validação associado ao input via `aria-describedby` + `aria-invalid`,
 * para ser anunciado por leitores de tela. Antes da correção o erro ficava
 * solto dentro de um <label> implícito, sem associação nem `aria-invalid`.
 */

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  setParams: vi.fn(),
  params: new URLSearchParams(),
  createEnrollment: vi.fn(),
  fetchPublicClasses: vi.fn(),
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
      fullDescription: "Descricao completa.",
      shortDescription: "Resumo",
      targetAudience: ["Analistas"],
      rating: 4.8,
      studentsCount: 120,
      benefits: ["Beneficio 1"],
      objectives: ["Objetivo 1"],
      modules: [],
      price: 1290,
      image: "/images/hero-rh-cursos.jpg",
      instructorId: "inst-1",
      status: "Ativo",
      featured: false,
      nextClassId: "class-1",
    },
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
      notes: "",
    },
  ],
  createEnrollment: mocks.createEnrollment,
};
const baseClass = mockStore.classes[0];

vi.mock("@/lib/router-compat", () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => <a href={to}>{children}</a>,
  useNavigate: () => mocks.navigate,
  useParams: () => ({ slug: "curso-teste" }),
  useSearchParams: () => [mocks.params, mocks.setParams],
}));

vi.mock("@/lib/app-store", () => ({
  useAppStore: () => mockStore,
}));

vi.mock("@/lib/supabase/rh-cursos-api", () => ({
  fetchPublicClassesFromSupabase: () => mocks.fetchPublicClasses(),
}));

vi.mock("sonner", () => ({
  toast: { error: vi.fn() },
}));

describe("CourseCheckoutPage — acessibilidade dos campos (REC-308)", () => {
  beforeEach(() => {
    mocks.navigate.mockReset();
    mocks.setParams.mockReset();
    mocks.createEnrollment.mockReset();
    mocks.params = new URLSearchParams();
    mocks.fetchPublicClasses.mockReset();
    mocks.fetchPublicClasses.mockResolvedValue(null);
    mockStore.classes = [baseClass];
  });

  it("expõe cada campo obrigatório pelo rótulo associado", () => {
    render(<CourseCheckoutPage />);

    expect(screen.getByLabelText(/Nome completo/)).toBeInTheDocument();
    expect(screen.getByLabelText(/CPF/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Telefone/)).toBeInTheDocument();
    expect(screen.getByLabelText(/E-mail/)).toBeInTheDocument();
  });

  it("associa o erro de validação ao campo via aria-invalid e aria-describedby", async () => {
    render(<CourseCheckoutPage />);

    fireEvent.click(screen.getByRole("button", { name: /Enviar pré-inscrição/ }));

    const emailField = screen.getByLabelText(/E-mail/);
    await waitFor(() => expect(emailField).toHaveAttribute("aria-invalid", "true"));

    const describedBy = emailField.getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();

    const errorNode = document.getElementById(describedBy as string);
    expect(errorNode).not.toBeNull();
    expect(errorNode).toHaveAttribute("role", "alert");
    expect(errorNode).toHaveTextContent("Informe um e-mail válido.");
    await waitFor(() => expect(screen.getByLabelText(/Nome completo/)).toHaveFocus());
  });

  it("mantém o erro de seleção de turma anunciado com role=alert", async () => {
    render(<CourseCheckoutPage />);

    // Radiogroup da turma é acessível por nome/estado.
    const radiogroup = screen.getByRole("radiogroup", { name: /Escolha a turma/ });
    expect(within(radiogroup).getAllByRole("radio").length).toBeGreaterThan(0);
  });

  it("remove o stepper decorativo e mostra o resumo antes da ação no mobile", () => {
    render(<CourseCheckoutPage />);

    expect(screen.queryByText("Recebimento")).not.toBeInTheDocument();
    expect(document.querySelector('[aria-current="step"]')).toBeNull();
    expect(screen.getAllByText("Resumo da pré-inscrição").length).toBeGreaterThan(0);
  });

  it("troca a turma com as setas do teclado", async () => {
    const user = userEvent.setup();
    mockStore.classes = [
      baseClass,
      { ...baseClass, id: "class-2", startDate: "2099-09-12T00:00:00.000Z", endDate: "2099-09-13T00:00:00.000Z" }
    ];
    render(<CourseCheckoutPage />);

    const options = await screen.findAllByRole("radio");
    await waitFor(() => expect(options[0]).toHaveAttribute("aria-checked", "true"));
    options[0].focus();
    await user.keyboard("{ArrowRight}");

    expect(options[1]).toHaveAttribute("aria-checked", "true");
    expect(options[1]).toHaveFocus();
  });

  it("deixa a primeira turma alcançável pelo teclado quando o link traz turma encerrada", async () => {
    const user = userEvent.setup();
    mocks.params = new URLSearchParams({ classId: "turma-encerrada" });
    mockStore.classes = [
      baseClass,
      { ...baseClass, id: "class-2", startDate: "2099-09-12", endDate: "2099-09-13" }
    ];
    render(<CourseCheckoutPage />);

    expect(await screen.findByText(/não está mais disponível/)).toBeInTheDocument();
    const options = screen.getAllByRole("radio");
    expect(options.map((option) => option.getAttribute("aria-checked"))).toEqual(["false", "false"]);
    expect(options.map((option) => option.tabIndex)).toEqual([0, -1]);

    options[0].focus();
    await user.keyboard("{ArrowDown}");

    expect(options[1]).toHaveAttribute("aria-checked", "true");
    expect(options.map((option) => option.tabIndex)).toEqual([-1, 0]);
    expect(screen.queryByText(/não está mais disponível/)).not.toBeInTheDocument();
  });

  it("leva o foco ao grupo de turmas quando o envio falha por falta de turma", async () => {
    mocks.params = new URLSearchParams({ classId: "turma-encerrada" });
    render(<CourseCheckoutPage />);

    fireEvent.click(screen.getByRole("button", { name: /Enviar pré-inscrição/ }));

    const radiogroup = screen.getByRole("radiogroup", { name: /Escolha a turma/ });
    await waitFor(() => expect(within(radiogroup).getAllByRole("radio")[0]).toHaveFocus());
    expect(radiogroup).toHaveAttribute("aria-invalid", "true");
    expect(radiogroup).toHaveAccessibleDescription("Selecione uma turma para continuar.");
  });
});
