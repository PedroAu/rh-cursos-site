import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";

import { AdminPagesPage } from "@/features/admin/pages/admin-pages-page";
import { SITE_PAGES } from "@/features/admin/pages/model/site-pages";

const mocks = vi.hoisted(() => ({
  refreshCoursePublicContents: vi.fn(),
  upsertCoursePublicContent: vi.fn(),
  courses: [{ id: "course-1", title: "Curso Base" }],
  coursePublicContents: [{
    id: "content-1",
    courseId: "course-1",
    heroSubtitle: "Conteúdo atual",
    highlights: [],
    faqItems: [],
    sidebar: {},
    corporateCta: {},
    testimonialOverride: null,
    published: true,
  }],
}));

vi.mock("@/lib/contexts/course-context", () => ({
  useCourseStore: () => ({
    courses: mocks.courses,
    coursePublicContents: mocks.coursePublicContents,
    refreshCoursePublicContents: mocks.refreshCoursePublicContents,
    upsertCoursePublicContent: mocks.upsertCoursePublicContent,
  }),
}));

describe("AdminPagesPage", () => {
  beforeEach(() => {
    mocks.refreshCoursePublicContents.mockReset().mockResolvedValue(undefined);
    mocks.upsertCoursePublicContent.mockReset().mockResolvedValue(undefined);
    mocks.courses.splice(0, mocks.courses.length, { id: "course-1", title: "Curso Base" });
    mocks.coursePublicContents.splice(0, mocks.coursePublicContents.length, {
      id: "content-1",
      courseId: "course-1",
      heroSubtitle: "Conteúdo atual",
      highlights: [],
      faqItems: [],
      sidebar: {},
      corporateCta: {},
      testimonialOverride: null,
      published: true,
    });
  });

  test("lista somente o inventário canônico de rotas públicas", () => {
    render(<AdminPagesPage />);

    expect(screen.getByRole("heading", { name: "Páginas do site", level: 1 })).toBeInTheDocument();
    const table = screen.getByRole("table", { name: "Páginas públicas do site" });
    const rows = within(table).getAllByRole("row").slice(1);

    expect(rows).toHaveLength(SITE_PAGES.length);
    for (const page of SITE_PAGES) {
      const row = within(table).getByRole("row", { name: new RegExp(page.title, "i") });
      expect(within(row).getByText(page.path)).toBeInTheDocument();
      expect(within(row).getByRole("link", { name: new RegExp(`Abrir ${page.title}`, "i") })).toHaveAttribute("href", page.path);
    }
  });

  test("mantém o inventário sem oferecer criação ou exclusão de rotas", () => {
    render(<AdminPagesPage />);

    expect(screen.getByText("Edição persistida para páginas de curso.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /nova página|excluir/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /editar|nova página|excluir/i })).not.toBeInTheDocument();
  });

  test("salva o conteúdo público estruturado pelo store administrativo", async () => {
    render(<AdminPagesPage />);

    fireEvent.change(screen.getByLabelText("Subtítulo do hero"), { target: { value: "Novo subtítulo" } });
    fireEvent.click(screen.getByRole("switch", { name: "Conteúdo publicado" }));
    fireEvent.click(screen.getByRole("button", { name: "Salvar conteúdo" }));

    await waitFor(() => expect(mocks.upsertCoursePublicContent).toHaveBeenCalledWith({
      id: "content-1",
      courseId: "course-1",
      heroSubtitle: "Novo subtítulo",
      highlights: [],
      faqItems: [],
      sidebar: {},
      corporateCta: {},
      testimonialOverride: {},
      published: false,
    }));
  });

  test("carrega a visão administrativa, incluindo conteúdo não publicado", async () => {
    render(<AdminPagesPage />);

    await waitFor(() => expect(mocks.refreshCoursePublicContents).toHaveBeenCalledTimes(1));
  });

  test("bloqueia JSON inválido antes de persistir", async () => {
    render(<AdminPagesPage />);

    fireEvent.change(screen.getByLabelText("Destaques (JSON)"), { target: { value: "[" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar conteúdo" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Destaques: JSON inválido.");
    expect(mocks.upsertCoursePublicContent).not.toHaveBeenCalled();
  });

  test("bloqueia um objeto em campo que exige lista", async () => {
    render(<AdminPagesPage />);

    fireEvent.change(screen.getByLabelText("Destaques (JSON)"), { target: { value: "{}" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar conteúdo" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Destaques: informe uma lista JSON válida");
    expect(mocks.upsertCoursePublicContent).not.toHaveBeenCalled();
  });

  test.each([
    {
      field: "CTA corporativa (JSON)",
      value: JSON.stringify({ primaryHref: "https://forbidden.example/x" }),
      expected: "CTA corporativa: informe um objeto JSON válido",
    },
    {
      field: "Destaques (JSON)",
      value: JSON.stringify(Array.from({ length: 9 }, (_, index) => ({
        title: `Destaque ${index + 1}`,
        description: "Descrição",
      }))),
      expected: "Destaques: informe uma lista JSON válida",
    },
    {
      field: "Barra lateral (JSON)",
      value: JSON.stringify({ chaveDesconhecida: "não permitida" }),
      expected: "Barra lateral: informe um objeto JSON válido",
    },
  ])("bloqueia conteúdo editorial fora do contrato: $field", async ({ field, value, expected }) => {
    render(<AdminPagesPage />);

    fireEvent.change(screen.getByLabelText(field), { target: { value } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar conteúdo" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(expected);
    expect(mocks.upsertCoursePublicContent).not.toHaveBeenCalled();
  });

  test("bloqueia payload total acima do limite usando contagem UTF-8", async () => {
    render(<AdminPagesPage />);
    const longAnswer = "á".repeat(3_000);
    fireEvent.change(screen.getByLabelText("Perguntas frequentes (JSON)"), {
      target: {
        value: JSON.stringify([
          { question: "Pergunta um", answer: longAnswer },
          { question: "Pergunta dois", answer: longAnswer },
        ]),
      },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar conteúdo" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("excede o limite total de 7500 bytes");
    expect(mocks.upsertCoursePublicContent).not.toHaveBeenCalled();
  });

  test("mostra a falha de persistência e reabilita o botão", async () => {
    mocks.upsertCoursePublicContent.mockRejectedValueOnce(new Error("Edge indisponível."));
    render(<AdminPagesPage />);

    fireEvent.click(screen.getByRole("button", { name: "Salvar conteúdo" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Edge indisponível.");
    expect(screen.getByRole("button", { name: "Salvar conteúdo" })).toBeEnabled();
  });

  test("recarrega o rascunho ao trocar de curso", () => {
    mocks.courses.push({ id: "course-2", title: "Curso Dois" });
    mocks.coursePublicContents.push({
      ...mocks.coursePublicContents[0],
      id: "content-2",
      courseId: "course-2",
      heroSubtitle: "Conteúdo do curso dois",
    });
    render(<AdminPagesPage />);

    fireEvent.change(screen.getByLabelText("Curso"), { target: { value: "course-2" } });

    expect(screen.getByLabelText("Subtítulo do hero")).toHaveValue("Conteúdo do curso dois");
  });

  test("preserva rascunho editado e sinaliza conflito quando o remoto muda", async () => {
    const view = render(<AdminPagesPage />);
    fireEvent.change(screen.getByLabelText("Subtítulo do hero"), { target: { value: "Rascunho local" } });

    mocks.coursePublicContents = [{
      ...mocks.coursePublicContents[0],
      heroSubtitle: "Alteração remota",
    }];
    view.rerender(<AdminPagesPage />);

    expect(await screen.findByRole("alert")).toHaveTextContent("alterado em outra sessão");
    expect(screen.getByLabelText("Subtítulo do hero")).toHaveValue("Rascunho local");
    fireEvent.click(screen.getByRole("button", { name: "Salvar conteúdo" }));
    expect(mocks.upsertCoursePublicContent).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Descartar rascunho e recarregar" }));
    expect(screen.getByLabelText("Subtítulo do hero")).toHaveValue("Alteração remota");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  test("orienta o cadastro quando não há cursos", () => {
    mocks.courses.splice(0);
    mocks.coursePublicContents.splice(0);
    render(<AdminPagesPage />);

    expect(screen.getByText("Cadastre um curso antes de criar o conteúdo público.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Salvar conteúdo" })).not.toBeInTheDocument();
  });
});
