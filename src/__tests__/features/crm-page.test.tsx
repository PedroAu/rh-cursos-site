import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test, vi } from "vitest";
import { CrmPage } from "@/features/admin/crm/crm-page";
import type { CrmDeal } from "@/features/admin/crm/types";

vi.mock("@/lib/app-store", () => ({ useAppStore: () => ({ leads: [{ id: "lead-ficticio", name: "Contato fictício", email: "contato@example.test", organization: "Organização de teste", type: "Curso", courseInterest: "eSocial", origin: "Site", status: "Novo", message: "Fixture", createdAt: "2026-10-13T12:00:00Z" }] }) }));
vi.mock("@/lib/router-compat", () => ({ Link: ({ to, children }: { to: string; children: React.ReactNode }) => <a href={to}>{children}</a> }));
const deal: CrmDeal = { id: "33333333-3333-4333-8333-333333333331", lead_id: "lead-ficticio", title: "Curso de demonstração", pipeline: "course", stage: "proposal", amount_cents: 120050, probability: 50, owner_id: null, expected_close: null, lost_reason: null, version: 1, created_at: "2026-10-13T12:00:00Z", updated_at: "2026-10-13T12:00:00Z" };
afterEach(() => vi.unstubAllGlobals());
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
function workspace(deals: CrmDeal[], extra: Record<string, unknown> = {}) { return { ok: true, data: { deals, activities: [], owners: [] }, counts: { deals: deals.length, activities: 0, owners: 0 }, pagination: { offset: 0, limit: 200, has_more: false }, truncated: { activities: false, owners: false }, ...extra }; }
async function mount(deals: CrmDeal[], failure = false, truncated = false) {
  vi.stubGlobal("fetch", vi.fn(async () => json(failure ? { ok: false, error: "CRM indisponível: configuração pendente" } : workspace(deals, { truncated: { activities: truncated, owners: false } }), failure ? 503 : 200)));
  await act(async () => { render(<CrmPage />); });
}

describe("CRM: estados reais e recorte compartilhado", () => {
  test("503 informa indisponibilidade e permite nova tentativa sem métricas fictícias", async () => {
    await mount([], true);
    expect(screen.getByRole("alert")).toHaveTextContent("configuração pendente");
    expect(screen.getByRole("button", { name: "Tentar novamente" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Nova oportunidade" })).toBeDisabled();
    expect(screen.queryByText("Carteira em aberto")).not.toBeInTheDocument();
  });
  test("base vazia oferece início da carteira, sem criar oportunidades de exemplo", async () => {
    await mount([]);
    expect(screen.getByText("Comece sua carteira comercial")).toBeInTheDocument();
    expect(screen.queryAllByRole("article")).toHaveLength(0);
    expect(screen.getByText(/0 de 0 carregadas/)).toBeInTheDocument();
  });
  test("busca por organização mantém o mesmo recorte no funil e na lista", async () => {
    await mount([deal, { ...deal, id: "33333333-3333-4333-8333-333333333332", lead_id: "outro-lead", title: "Outra venda", stage: "won" }]);
    fireEvent.change(screen.getByLabelText("Buscar oportunidades"), { target: { value: "organização de teste" } });
    expect(screen.getByText(/1 de 2 carregadas/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: deal.title })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Outra venda" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("tab", { name: "Oportunidades" }));
    expect(screen.getByRole("button", { name: deal.title })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Outra venda" })).not.toBeInTheDocument();
  });
  test("atividades truncadas não produzem conclusão falsa de ausência/inatividade", async () => {
    await mount([deal], false, true);
    expect(screen.getByLabelText("Atenção necessária")).toBeDisabled();
    expect(screen.getByText("Atividades incompletas", { exact: true })).toBeInTheDocument();
    expect(screen.queryByText("Defina um próximo passo", { exact: true })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("tab", { name: "Indicadores" }));
    expect(screen.getAllByText("Dados incompletos", { exact: true })).toHaveLength(2);
  });
  test("carrega próxima página pelo offset e mescla IDs repetidos sem copiar oportunidade", async () => {
    const firstPage = Array.from({ length: 200 }, (_, index) => ({ ...deal, id: `pagina-1-${index}`, title: `Oportunidade da primeira página ${index}` }));
    const fetchMock = vi.fn(async (url: string) => json(url.includes("offset=200") ? workspace([{ ...firstPage[0], title: "Oportunidade repetida atualizada" }, { ...deal, id: "nova-pagina-2", title: "Oportunidade da segunda página" }], { counts: { deals: 202, activities: 0, owners: 0 }, pagination: { offset: 200, limit: 200, has_more: false } }) : workspace(firstPage, { counts: { deals: 202, activities: 0, owners: 0 }, pagination: { offset: 0, limit: 200, has_more: true } })));
    vi.stubGlobal("fetch", fetchMock);
    await act(async () => { render(<CrmPage />); });
    expect(screen.getByText(/200 de 200 carregadas/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Carregar mais oportunidades" }));
    expect(await screen.findByText(/201 de 201 carregadas/)).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([url]) => url.includes("offset=200"))).toBe(true);
    expect(screen.getByRole("button", { name: "Oportunidade repetida atualizada" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Oportunidade da segunda página" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Oportunidade da primeira página 0" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Carregar mais oportunidades" })).not.toBeInTheDocument();
  });
});

