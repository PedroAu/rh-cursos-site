import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createCrmDeal, updateCrmDeal, completeCrmActivity, crmDatabaseError, listCrmWorkspace, listCrmEvents } from "@/features/admin/crm/server";
const id = "30000000-0000-4000-8000-000000000001";
function query(result: unknown) {
  const builder: Record<string, unknown> = {};
  for (const name of ["select", "order", "range", "in", "limit", "eq", "maybeSingle"]) builder[name] = vi.fn(() => builder);
  builder.then = (resolve: (value: unknown) => void) => Promise.resolve(result).then(resolve);
  return builder;
}
describe("CRM server", () => {
  it.each([["PT409", 409], ["40001", 409], ["23505", 409], ["P0002", 404], ["42501", 403], ["23503", 400], ["23514", 400], ["PGRST202", 503], ["42P01", 503], ["unexpected", 500]])("maps DB error %s without exposing DB payload", (code, status) => {
    const error = crmDatabaseError({ code: String(code), message: "private contact/token" });
    expect(error.status).toBe(status);
    expect(error.message).not.toContain("private");
  });
  it("keeps supplied retry ID and passes version separately", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: { id, version: 2 }, error: null });
    const client = { rpc } as unknown as SupabaseClient;
    const input = { id, lead_id: "lead-1", title: "Deal", pipeline: "course" as const, stage: "qualification" as const, amount_cents: 100, probability: 20, owner_id: null, expected_close: null, lost_reason: null };
    await createCrmDeal(client, input);
    expect(rpc).toHaveBeenCalledWith("crm_create_deal", { p_id: id, p_payload: expect.not.objectContaining({ id }) });
    await updateCrmDeal(client, id, { version: 1, title: "Novo" });
    expect(rpc).toHaveBeenCalledWith("crm_update_deal", { p_id: id, p_version: 1, p_patch: { title: "Novo" } });
    await completeCrmActivity(client, id, false);
    expect(rpc).toHaveBeenCalledWith("crm_complete_activity", { p_id: id, p_completed: false });
  });
  it("reports page total separately and activities/owner truncation", async () => {
    const deals = query({ data: [{ id }], error: null, count: 201 });
    const activities = query({ data: [{ id: "a" }], error: null, count: 1001 });
    const owners = query({ data: [{ id: "o" }], error: null, count: 201 });
    const from = vi.fn((table) => table === "crm_deals" ? deals : activities);
    const rpc = vi.fn(() => owners);
    const data = await listCrmWorkspace({ from, rpc } as unknown as SupabaseClient, { offset: 0, limit: 200 });
    expect(data.counts).toEqual({ deals: 201, activities: 1001, owners: 201 });
    expect(data.pagination.has_more).toBe(true);
    expect(data.truncated).toEqual({ activities: true, owners: true });
    expect(activities.in).toHaveBeenCalledWith("deal_id", [id]);
    expect(deals.range).toHaveBeenCalledWith(0, 199);
    expect(rpc).toHaveBeenCalledWith("crm_list_owners", undefined, { count: "exact" });
  });
  it("empty workspace does not manufacture activities", async () => {
    const from = vi.fn(() => query({ data: [], count: 0, error: null }));
    const rpc = vi.fn(() => query({ data: [], count: 0, error: null }));
    const data = await listCrmWorkspace({ from, rpc } as unknown as SupabaseClient, { offset: 0, limit: 100 });
    expect(from).toHaveBeenCalledTimes(1);
    expect(data.data).toEqual({ deals: [], activities: [], owners: [] });
    expect(data.counts.activities).toBe(0);
  });
  it("unknown deal history returns 404 before querying events", async () => {
    const from = vi.fn(() => query({ data: null, error: null }));
    await expect(listCrmEvents({ from } as unknown as SupabaseClient, id, { offset: 0, limit: 100 })).rejects.toMatchObject({ status: 404 });
    expect(from).toHaveBeenCalledTimes(1);
  });
});

