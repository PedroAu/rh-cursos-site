import { describe, expect, test } from "vitest";
import { buildCrmMetrics, dealHealth, filterDeals, nextActivity, parseAmountCents } from "@/features/admin/crm/model";
import type { CrmDeal, CrmActivity } from "@/features/admin/crm/types";

const now = new Date("2026-10-13T12:00:00Z").getTime();
const deal = { id: "d1", lead_id: "l1", title: "Treinamento", pipeline: "course", stage: "proposal", amount_cents: 10501, probability: 50, owner_id: null, expected_close: "2026-10-12", lost_reason: null, version: 1, created_at: "2026-10-01T12:00:00Z", updated_at: "2026-10-01T12:00:00Z" } satisfies CrmDeal;
const activity = { id: "a1", deal_id: "d1", kind: "call", title: "Retornar", notes: null, due_at: "2026-10-12T12:00:00Z", completed_at: null, created_at: "2026-10-01T12:00:00Z", created_by: "u1" } satisfies CrmActivity;

describe("CRM model", () => {
  test("usa centavos inteiros e previsão só de abertas; vitória não é caixa recebido", () => {
    const metrics = buildCrmMetrics([deal, { ...deal, id: "d2", stage: "won", probability: 100 }, { ...deal, id: "d3", stage: "lost", probability: 0 }], [activity], now);
    expect(metrics.openAmount).toBe(10501);
    expect(metrics.weightedAmount).toBe(5251);
    expect(metrics.winRate).toBe(50);
    expect(metrics.overdueActivities).toBe(1);
  });
  test("prioriza prazo vencido e usa atividade concluída para determinar inatividade", () => {
    expect(dealHealth(deal, [activity], now).key).toBe("overdue");
    expect(dealHealth({ ...deal, expected_close: null }, [{ ...activity, due_at: null, completed_at: "2026-10-13T10:00:00Z" }], now).key).toBe("no_activity");
    expect(dealHealth({ ...deal, stage: "won" }, [], now).key).toBe("closed");
  });
  test("atividade futura não reinicia relógio de inatividade; notas não viram tarefas", () => {
    expect(dealHealth({ ...deal, expected_close: null }, [{ ...activity, due_at: "2026-11-01T12:00:00Z" }], now).key).toBe("stale");
    expect(nextActivity(deal.id, [{ ...activity, kind: "note" }])).toBeUndefined();
  });
  test("busca ignora acentos e aceita contato/empresa, filtros compartilham o mesmo conjunto", () => {
    const leads = [{ id: "l1", name: "José", email: "jose@example.test", organization: "Câmara" }];
    expect(filterDeals([deal], leads, [], { search: "camara", pipeline: "all", owner: "all", health: "all", outcome: "all" }, now)).toHaveLength(1);
    expect(filterDeals([deal], leads, [], { search: "jose", pipeline: "all", owner: "all", health: "all", outcome: "won" }, now)).toHaveLength(0);
  });
  test("valores vazios ou com mais de dois decimais não viram zero silenciosamente", () => {
    expect(parseAmountCents("1200,50")).toBe(120050);
    expect(parseAmountCents("0")).toBe(0);
    expect(parseAmountCents("")).toBeNull();
    expect(parseAmountCents("1.005")).toBeNull();
    expect(parseAmountCents("-10")).toBeNull();
  });
});

