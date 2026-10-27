import { describe, expect, it } from "vitest";
import { createActivitySchema, createDealSchema, updateDealSchema, crmPaginationSchema } from "@/features/admin/crm/schemas";
const base = { lead_id: "lead-1", title: "Turma eSocial", pipeline: "course", amount_cents: 120050, probability: 35 };
describe("CRM strict schemas", () => {
  it("preserves integer cents and explicit probability and normalizes defaults", () => {
    expect(createDealSchema.parse(base)).toMatchObject({ amount_cents: 120050, probability: 35, stage: "qualification", owner_id: null, expected_close: null });
  });
  it.each([{ amount_cents: -1 }, { amount_cents: 3.14 }, { amount_cents: "3500" }, { probability: 101 }, { probability: -1 }, { probability: 0.5 }, { title: " " }, { lead_id: "x".repeat(81) }, { stage: "unknown" }, { owner_id: "anyone" }, { expected_close: "2026-02-30" }, { actor_id: "spoof" }])("rejects invalid fields %s", (patch) => {
    expect(createDealSchema.safeParse({ ...base, ...patch }).success).toBe(false);
  });
  it("requires lost reason and forbids it in other stages", () => {
    expect(createDealSchema.safeParse({ ...base, stage: "lost" }).success).toBe(false);
    expect(createDealSchema.safeParse({ ...base, lost_reason: "Orçamento" }).success).toBe(false);
    expect(createDealSchema.safeParse({ ...base, stage: "lost", lost_reason: "Orçamento" }).success).toBe(true);
  });
  it("requires version and actual editable fields and preserves nullable fields", () => {
    expect(updateDealSchema.safeParse({ title: "Novo" }).success).toBe(false);
    expect(updateDealSchema.safeParse({ version: 1 }).success).toBe(false);
    expect(updateDealSchema.safeParse({ version: 1, lead_id: "lead-2" }).success).toBe(false);
    expect(updateDealSchema.parse({ version: 2, owner_id: null, expected_close: null })).toEqual({ version: 2, owner_id: null, expected_close: null });
  });
  it("validates ISO activity timezone and limits notes", () => {
    const activity = { deal_id: "30000000-0000-4000-8000-000000000001", kind: "task", title: "Próximo contato" };
    expect(createActivitySchema.parse(activity)).toMatchObject({ notes: null, due_at: null });
    expect(createActivitySchema.safeParse({ ...activity, due_at: "2026-10-13T10:00:00" }).success).toBe(false);
    expect(createActivitySchema.safeParse({ ...activity, notes: "x".repeat(4001) }).success).toBe(false);
    expect(createActivitySchema.safeParse({ ...activity, due_at: "2026-10-13T10:00:00-03:00" }).success).toBe(true);
  });
  it("makes pagination limits explicit", () => {
    expect(crmPaginationSchema.parse({})).toEqual({ offset: 0, limit: 100 });
    expect(crmPaginationSchema.safeParse({ limit: "201" }).success).toBe(false);
    expect(crmPaginationSchema.safeParse({ offset: "-1" }).success).toBe(false);
  });
});

