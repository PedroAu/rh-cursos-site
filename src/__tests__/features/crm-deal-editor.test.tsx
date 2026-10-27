import { createRef } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { DealEditor } from "@/features/admin/crm/deal-editor";
import type { CrmDeal } from "@/features/admin/crm/types";
import type { Lead } from "@/types";

vi.mock("@/features/admin/leads/timeline/lead-timeline", () => ({ LeadTimeline: () => <div>Timeline de email</div> }));

const deal: CrmDeal = { id: "33333333-3333-4333-8333-333333333331", lead_id: "lead-ficticio", title: "Capacitação fictícia", pipeline: "course", stage: "proposal", amount_cents: 120050, probability: 50, owner_id: null, expected_close: null, lost_reason: null, version: 3, created_at: "2026-10-13T12:00:00Z", updated_at: "2026-10-13T12:00:00Z" };
const lead: Lead = { id: deal.lead_id, name: "Contato fictício", email: "contato@example.test", type: "Curso", courseInterest: "eSocial", origin: "Site", status: "Novo", message: "Dados de teste", createdAt: deal.created_at };
const json = (payload: unknown, status = 200) => new Response(JSON.stringify(payload), { status, headers: { "Content-Type": "application/json" } });
let failStatus = 0;
let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  failStatus = 0;
  fetchMock = vi.fn(async (_url: string, options?: RequestInit) => {
    if (!options?.method || options.method === "GET") return json({ ok: true, data: { events: [] }, pagination: { has_more: false } });
    if (failStatus) return json({ ok: false, error: "Falha simulada ao salvar" }, failStatus);
    return json({ ok: true, data: { deal: { ...deal, ...JSON.parse(String(options.body)), version: 4 } } });
  });
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

async function mount() {
  const onSaved = vi.fn();
  const onActivityChange = vi.fn();
  await act(async () => { render(<DealEditor deal={deal} leads={[lead]} owners={[]} activities={[]} triggerRef={createRef()} onClose={vi.fn()} onSaved={onSaved} onActivityChange={onActivityChange} />); });
  return { onSaved, onActivityChange };
}

describe("CRM: rascunho e persistência no editor real", () => {
  test("uma falha de gravação mantém texto e valor e não anuncia sucesso", async () => {
    failStatus = 500;
    const { onSaved } = await mount();
    fireEvent.change(screen.getByLabelText("Nome da oportunidade"), { target: { value: "Rascunho que deve permanecer" } });
    fireEvent.change(screen.getByLabelText(/^Valor da oportunidade/), { target: { value: "1567,89" } });
    await userEvent.click(screen.getByRole("button", { name: "Salvar oportunidade" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Falha simulada");
    expect(screen.getByLabelText("Nome da oportunidade")).toHaveValue("Rascunho que deve permanecer");
    expect(screen.getByLabelText(/^Valor da oportunidade/)).toHaveValue("1567,89");
    expect(onSaved).not.toHaveBeenCalled();
  });
  test("409 preserva o rascunho e instrui a reabrir os dados atuais", async () => {
    failStatus = 409;
    const { onSaved } = await mount();
    fireEvent.change(screen.getByLabelText("Nome da oportunidade"), { target: { value: "Edição concorrente preservada" } });
    await userEvent.click(screen.getByRole("button", { name: "Salvar oportunidade" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Seu rascunho foi preservado");
    expect(screen.getByRole("alert")).toHaveTextContent("clique em Atualizar");
    expect(screen.getByRole("alert")).toHaveTextContent("reabra a oportunidade");
    expect(screen.getByLabelText("Nome da oportunidade")).toHaveValue("Edição concorrente preservada");
    expect(onSaved).not.toHaveBeenCalled();
  });
  test("envia centavos e versão esperada; confirmação depende da resposta de sucesso", async () => {
    const { onSaved } = await mount();
    fireEvent.change(screen.getByLabelText(/^Valor da oportunidade/), { target: { value: "1567,89" } });
    await userEvent.click(screen.getByRole("button", { name: "Salvar oportunidade" }));
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    const write = fetchMock.mock.calls.find(([, options]) => options?.method === "PATCH");
    expect(JSON.parse(String(write?.[1]?.body))).toMatchObject({ amount_cents: 156789, version: 3, lost_reason: null });
    expect(onSaved.mock.calls[0][0]).toMatchObject({ amount_cents: 156789, version: 4 });
  });
  test("falha ao registrar atividade mantém tipo, título e observações", async () => {
    failStatus = 500;
    const { onActivityChange } = await mount();
    await userEvent.click(screen.getByRole("tab", { name: "Atividades" }));
    await userEvent.selectOptions(screen.getByLabelText("Tipo de atividade"), "note");
    fireEvent.change(screen.getByLabelText("Título da atividade"), { target: { value: "Anotação para nova tentativa" } });
    fireEvent.change(screen.getByLabelText("Observações"), { target: { value: "Texto que deve sobreviver à falha" } });
    await userEvent.click(screen.getByRole("button", { name: "Registrar atividade" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Falha simulada");
    expect(screen.getByLabelText("Tipo de atividade")).toHaveValue("note");
    expect(screen.getByLabelText("Título da atividade")).toHaveValue("Anotação para nova tentativa");
    expect(screen.getByLabelText("Observações")).toHaveValue("Texto que deve sobreviver à falha");
    expect(onActivityChange).not.toHaveBeenCalled();
  });
  test("registrar atividade atualiza o histórico sem exigir fechar o detalhe", async () => {
    let registered = false;
    fetchMock.mockImplementation(async (_url: string, options?: RequestInit) => {
      if (!options?.method || options.method === "GET") return json({ ok: true, data: { events: registered ? [{ id: "evento-ficticio", deal_id: deal.id, event_type: "activity_created", actor_id: "administrador-ficticio", occurred_at: deal.created_at, changes: {} }] : [] }, pagination: { has_more: false } });
      registered = true;
      return json({ ok: true, data: { activity: { id: "atividade-ficticia", deal_id: deal.id, kind: "note", title: "Nota para o histórico", notes: null, due_at: null, completed_at: null, created_at: deal.created_at, created_by: "administrador-ficticio" } } });
    });
    const { onActivityChange } = await mount();
    await userEvent.click(screen.getByRole("tab", { name: "Atividades" }));
    await userEvent.selectOptions(screen.getByLabelText("Tipo de atividade"), "note");
    fireEvent.change(screen.getByLabelText("Título da atividade"), { target: { value: "Nota para o histórico" } });
    await userEvent.click(screen.getByRole("button", { name: "Registrar atividade" }));
    await waitFor(() => expect(onActivityChange).toHaveBeenCalledTimes(1));
    await userEvent.click(screen.getByRole("tab", { name: "Histórico" }));
    expect(await screen.findByText("Atividade registrada", { exact: true })).toBeInTheDocument();
  });
});

