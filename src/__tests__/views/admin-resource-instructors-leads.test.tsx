import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { createAdminStoreFixture } from "../../../tests/fixtures/admin-store";
import { AdminResourcePage } from "@/views/admin/AdminResourcePage";

const mocks = vi.hoisted(() => ({
  useAppStore: vi.fn(),
}));

vi.mock("@/lib/app-store", () => ({ useAppStore: mocks.useAppStore }));
vi.mock("@/hooks/use-hotkey", () => ({ useHotkey: vi.fn() }));

function createStore() {
  return {
    ...createAdminStoreFixture(),
    deleteInstructor: vi.fn(),
    upsertInstructor: vi.fn(),
    deleteLead: vi.fn(),
    updateLead: vi.fn(),
    createLead: vi.fn(),
  };
}

describe("AdminResourcePage — instrutores e leads", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  beforeEach(() => {
    vi.useRealTimers();
    mocks.useAppStore.mockReset();
  });

  test("exibe instrutores em cards responsivos com contagens reais e ação de edição", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-10T12:00:00.000Z"));
    const store = createStore();
    mocks.useAppStore.mockReturnValue(store);

    render(<AdminResourcePage resource="instructors" />);

    expect(screen.getByRole("heading", { level: 1, name: "Instrutores" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Novo instrutor" })).toBeInTheDocument();

    const grid = screen.getByTestId("instructor-card-grid");
    expect(grid).toHaveClass("grid-cols-1", "md:grid-cols-2", "xl:grid-cols-3");

    const card = screen.getByRole("article", { name: "Instrutor Ana Lima" });
    expect(within(card).getByText("eSocial e folha")).toBeInTheDocument();
    expect(within(card).getByText("Ativo")).toBeInTheDocument();
    expect(within(card).getByText("Cursos").nextElementSibling).toHaveTextContent("1");
    expect(within(card).getByText("Turmas ativas").nextElementSibling).toHaveTextContent("1");

    fireEvent.click(within(card).getByRole("button", { name: "Editar" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Editar registro" })).toBeInTheDocument();
  });

  test("mostra métricas de 30 dias e chips de origem acessíveis que filtram leads", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-17T12:00:00.000Z"));
    const store = createStore();
    store.leads = [
      { ...store.leads[0], id: "recent-site", name: "Lead recente", createdAt: "2026-07-01T10:00:00.000Z", origin: "Site", status: "Novo" },
      { ...store.leads[1], id: "old-linkedin", name: "Lead antigo", createdAt: "2026-05-01T10:00:00.000Z", origin: "LinkedIn", status: "Em atendimento" },
    ];
    mocks.useAppStore.mockReturnValue(store);

    render(<AdminResourcePage resource="leads" />);

    expect(screen.getByRole("heading", { level: 1, name: "Leads" })).toBeInTheDocument();
    expect(screen.getByText("Leads nos últimos 30 dias").parentElement?.parentElement).toHaveTextContent("1");
    expect(screen.getByText("Aguardando contato").parentElement?.parentElement).toHaveTextContent("1");

    const allChip = screen.getByRole("button", { name: "Todas" });
    const siteChip = screen.getByRole("button", { name: "Site" });
    expect(allChip).toHaveAttribute("aria-pressed", "true");
    expect(siteChip).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(siteChip);
    expect(siteChip).toHaveAttribute("aria-pressed", "true");
    expect(allChip).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("Lead recente")).toBeInTheDocument();
    expect(screen.queryByText("Lead antigo")).not.toBeInTheDocument();

    expect(screen.getByRole("columnheader", { name: "Contato" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Recebido" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Exportar" })).toBeInTheDocument();
  });

  test("mantém o estado vazio responsivo ao filtro de busca", () => {
    mocks.useAppStore.mockReturnValue(createStore());
    render(<AdminResourcePage resource="leads" />);

    fireEvent.change(screen.getByPlaceholderText("Buscar por nome, título ou referência."), {
      target: { value: "lead inexistente" },
    });

    expect(screen.getByText("Nenhum registro encontrado.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Exportar" })).not.toBeInTheDocument();
  });

  test("protege reload quando o formulário contém alterações pendentes", async () => {
    mocks.useAppStore.mockReturnValue(createStore());
    render(<AdminResourcePage resource="instructors" />);
    fireEvent.click(screen.getByRole("button", { name: "Novo instrutor" }));
    fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "Nova pessoa" } });

    await waitFor(() => {
      const event = new Event("beforeunload", { cancelable: true });
      window.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
    });
  });

  test("abre um lead por deep link e remove somente o leadId ao voltar", async () => {
    const store = createStore();
    const leadId = store.leads[0].id;
    window.history.replaceState(null, "", `/admin/leads?leadId=${leadId}&timelineTypes=OPENED`);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true, data: [] }), { status: 200 })));
    mocks.useAppStore.mockReturnValue(store);

    render(<AdminResourcePage resource="leads" />);
    expect(await screen.findByRole("heading", { name: "Leads · Detalhes do registro" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Voltar para a lista" }));

    expect(window.location.search).not.toContain("leadId=");
    expect(window.location.search).toContain("timelineTypes=OPENED");
  });

  test("mostra os dados recebidos do formulário nos detalhes do lead", async () => {
    const store = createStore();
    store.leads[0] = {
      ...store.leads[0], organization: "Órgão Exemplo", teamSize: 25,
      preferredModality: "Presencial", trainingObjective: "Capacitar a equipe",
      trainingTheme: "Folha de pagamento", mainChallenges: "Revisar processos",
      message: "Precisamos de uma proposta.\nInício no próximo mês.",
    };
    window.history.replaceState(null, "", `/admin/leads?leadId=${store.leads[0].id}`);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true, data: [] }), { status: 200 })));
    mocks.useAppStore.mockReturnValue(store);

    render(<AdminResourcePage resource="leads" />);
    const heading = await screen.findByRole("heading", { name: "Leads · Detalhes do registro" });
    const detail = heading.closest("section") ?? heading.parentElement?.parentElement?.parentElement;
    expect(detail).toBeTruthy();
    for (const value of ["Órgão Exemplo", "25", "Presencial", "Capacitar a equipe", "Folha de pagamento", "Revisar processos", "Precisamos de uma proposta. Início no próximo mês."]) {
      expect(within(detail as HTMLElement).getByText(value)).toBeInTheDocument();
    }
  });

  test("pagina recursos, abre detalhe real e exige confirmação antes de excluir", () => {
    const store = createStore();
    store.instructors = Array.from({ length: 6 }, (_, index) => ({
      ...store.instructors[0],
      id: `instructor-${index + 1}`,
      name: `Instrutor ${index + 1}`,
      email: `instrutor-${index + 1}@example.test`,
    }));
    mocks.useAppStore.mockReturnValue(store);
    vi.stubGlobal("confirm", vi.fn().mockReturnValue(false));

    render(<AdminResourcePage resource="instructors" />);

    expect(screen.getByText("Mostrando 1–5 de 6")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Página 2" }));
    expect(screen.getByText("Mostrando 6–6 de 6")).toBeInTheDocument();
    expect(screen.getByRole("article", { name: "Instrutor Instrutor 6" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Ver detalhes de Instrutor 6" }));
    expect(screen.getByRole("heading", { name: "Instrutores · Detalhes do registro" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Voltar para a lista" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Excluir instrutor Instrutor 6" }));
    expect(window.confirm).toHaveBeenCalledWith("Excluir instrutores instructor-6? Esta ação não pode ser desfeita.");
    expect(store.deleteInstructor).not.toHaveBeenCalled();

  });

  test("mantém o detalhe aberto enquanto a exclusão assíncrona falha", async () => {
    const store = createStore();
    store.deleteInstructor.mockRejectedValueOnce(new Error("Falha ao excluir"));
    mocks.useAppStore.mockReturnValue(store);
    vi.stubGlobal("confirm", vi.fn().mockReturnValue(true));

    render(<AdminResourcePage resource="instructors" />);
    fireEvent.click(screen.getByRole("button", { name: "Ver detalhes de Ana Lima" }));
    fireEvent.click(screen.getByRole("button", { name: "Excluir instrutor Ana Lima" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Falha ao excluir");
    expect(screen.getByRole("heading", { name: "Instrutores · Detalhes do registro" })).toBeInTheDocument();
  });
});
