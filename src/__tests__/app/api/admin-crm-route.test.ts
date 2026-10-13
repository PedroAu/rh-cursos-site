// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ createClient: vi.fn(), getUser: vi.fn(), getAssurance: vi.fn(), profile: vi.fn(), rpc: vi.fn(), list: vi.fn(), configured: true, lockdown: false }));
vi.mock("next/headers", () => ({ cookies: vi.fn(async () => ({ getAll: () => [], set: vi.fn() })) }));
vi.mock("@/lib/supabase/session", () => ({ createSupabaseSSRClient: mocks.createClient, get isSupabaseSsrConfigured() { return mocks.configured; } }));
vi.mock("@/lib/lockdown", () => ({ isLockdownActive: () => mocks.lockdown, LOCKDOWN_RESPONSE_BODY: { ok: false, error: "Indisponível" } }));
vi.mock("@/features/admin/crm/server", async (original) => ({ ...await original<typeof import("@/features/admin/crm/server")>(), listCrmWorkspace: mocks.list }));
const id = "30000000-0000-4000-8000-000000000001";
function request(body: unknown, headers: Record<string, string> = {}, method = "POST") {
  return new Request("https://site.test/api/admin/crm/deals", { method, headers: { origin: "https://site.test", "content-type": "application/json", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) });
}
const base = { lead_id: "lead-1", title: "Oportunidade", pipeline: "course", amount_cents: 10000, probability: 25 };
describe("CRM API boundaries", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.configured = true;
    mocks.lockdown = false;
    mocks.getUser.mockResolvedValue({ data: { user: { id, app_metadata: { role: "admin" } } }, error: null });
    mocks.getAssurance.mockResolvedValue({ data: { currentLevel: "aal1", nextLevel: "aal1" }, error: null });
    mocks.profile.mockResolvedValue({ data: { role: "admin" }, error: null });
    const from = vi.fn(() => ({ select: vi.fn(() => ({ eq: vi.fn(() => ({ maybeSingle: mocks.profile })) })) }));
    mocks.createClient.mockReturnValue({ auth: { getUser: mocks.getUser, mfa: { getAuthenticatorAssuranceLevel: mocks.getAssurance } }, from, rpc: mocks.rpc });
    mocks.rpc.mockResolvedValue({ data: { id }, error: null });
    mocks.list.mockResolvedValue({ ok: true, data: { deals: [], activities: [], owners: [] }, counts: { deals: 0, activities: 0, owners: 0 }, pagination: { offset: 0, limit: 100, has_more: false }, truncated: { activities: false, owners: false } });
  });
  it("returns 401 without a validated session and no-store", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null }, error: null });
    const route = await import("../../../../app/api/admin/crm/route");
    const response = await route.GET(new Request("https://site.test/api/admin/crm"));
    expect(response.status).toBe(401);
    expect(response.headers.get("Cache-Control")).toContain("no-store");
    expect(mocks.list).not.toHaveBeenCalled();
  });
  it.each(["metadata", "profile"])("returns 403 for admin disagreement in %s", async (source) => {
    if (source === "metadata") mocks.getUser.mockResolvedValue({ data: { user: { id, app_metadata: { role: "student" } } }, error: null });
    else mocks.profile.mockResolvedValue({ data: { role: "student" }, error: null });
    const route = await import("../../../../app/api/admin/crm/route");
    expect((await route.GET(new Request("https://site.test/api/admin/crm"))).status).toBe(403);
    expect(mocks.list).not.toHaveBeenCalled();
  });
  it("requires MFA step-up on direct reads and writes before querying CRM data", async () => {
    mocks.getAssurance.mockResolvedValue({ data: { currentLevel: "aal1", nextLevel: "aal2" }, error: null });
    const read = await import("../../../../app/api/admin/crm/route");
    const write = await import("../../../../app/api/admin/crm/deals/route");
    const response = await read.GET(new Request("https://site.test/api/admin/crm"));
    expect(response.status).toBe(403);
    expect((await response.json()).error).toContain("segundo fator");
    expect((await write.POST(request(base))).status).toBe(403);
    expect(mocks.profile).not.toHaveBeenCalled();
    expect(mocks.list).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it.each([
    { data: null, error: null },
    { data: { currentLevel: "aal1", nextLevel: "aal1" }, error: { message: "MFA unavailable" } },
    { data: { currentLevel: "unknown", nextLevel: "aal2" }, error: null },
  ])("fails closed when canonical MFA assurance is unavailable or invalid: %s", async (assurance) => {
    mocks.getAssurance.mockResolvedValue(assurance);
    const route = await import("../../../../app/api/admin/crm/deals/route");
    expect((await route.POST(request(base))).status).toBe(403);
    expect(mocks.profile).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("allows a verified AAL2 session through the canonical guard", async () => {
    mocks.getAssurance.mockResolvedValue({ data: { currentLevel: "aal2", nextLevel: "aal2" }, error: null });
    const route = await import("../../../../app/api/admin/crm/deals/route");
    expect((await route.POST(request(base))).status).toBe(201);
    expect(mocks.getAssurance).toHaveBeenCalled();
    expect(mocks.profile).toHaveBeenCalled();
    expect(mocks.rpc).toHaveBeenCalledWith("crm_create_deal", expect.any(Object));
  });
  it("fails closed with 503 without DB configuration", async () => {
    mocks.configured = false;
    const route = await import("../../../../app/api/admin/crm/route");
    expect((await route.GET(new Request("https://site.test/api/admin/crm"))).status).toBe(503);
    expect(mocks.createClient).not.toHaveBeenCalled();
  });
  it("preserves migration-unavailable 503 and version-conflict 409", async () => {
    const route = await import("../../../../app/api/admin/crm/deals/[dealId]/route");
    const ctx = { params: Promise.resolve({ dealId: id }) };
    mocks.rpc.mockResolvedValue({ data: null, error: { code: "40001", message: "private" } });
    const conflict = await route.PATCH(request({ version: 1, title: "Atualizado" }, {}, "PATCH"), ctx);
    expect(conflict.status).toBe(409);
    expect(await conflict.text()).not.toContain("private");
    mocks.rpc.mockResolvedValue({ data: null, error: { code: "PGRST202" } });
    expect((await route.PATCH(request({ version: 1, title: "Atualizado" }, {}, "PATCH"), ctx)).status).toBe(503);
  });
  it("requires same-origin and JSON and validates before mutations", async () => {
    const route = await import("../../../../app/api/admin/crm/deals/route");
    expect((await route.POST(request(base, { origin: "https://evil.test" }))).status).toBe(403);
    const absentOrigin = request(base); absentOrigin.headers.delete("origin");
    expect((await route.POST(absentOrigin)).status).toBe(403);
    expect((await route.POST(request(base, { "content-type": "text/plain" }))).status).toBe(400);
    expect((await route.POST(request("{"))).status).toBe(400);
    expect((await route.POST(request({ ...base, actor_id: id }))).status).toBe(400);
    expect((await route.POST(request({ ...base, amount_cents: -1 }))).status).toBe(400);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("caps actual streamed bytes without relying on content-length", async () => {
    const route = await import("../../../../app/api/admin/crm/deals/route");
    expect((await route.POST(request({ ...base, title: "x".repeat(20000) }))).status).toBe(400);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("persists with the caller client and returns only after RPC confirmation", async () => {
    const route = await import("../../../../app/api/admin/crm/deals/route");
    const response = await route.POST(request({ ...base, id }));
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ ok: true, data: { deal: { id } } });
    expect(mocks.rpc).toHaveBeenCalledWith("crm_create_deal", { p_id: id, p_payload: expect.objectContaining({ lead_id: "lead-1", stage: "qualification" }) });
    expect(response.headers.get("Cache-Control")).toContain("no-store");
  });
  it("creates a manual activity and completes it through caller RPC", async () => {
    const create = await import("../../../../app/api/admin/crm/activities/route");
    const response = await create.POST(request({ id, deal_id: id, kind: "email", title: "Registro manual", due_at: null }));
    expect(response.status).toBe(201);
    expect(mocks.rpc).toHaveBeenCalledWith("crm_create_activity", { p_id: id, p_payload: { deal_id: id, kind: "email", title: "Registro manual", notes: null, due_at: null } });
    const update = await import("../../../../app/api/admin/crm/activities/[activityId]/route");
    const completed = await update.PATCH(request({ completed: true }, {}, "PATCH"), { params: Promise.resolve({ activityId: id }) });
    expect(completed.status).toBe(200);
    expect(mocks.rpc).toHaveBeenCalledWith("crm_complete_activity", { p_id: id, p_completed: true });
    expect(await completed.json()).toEqual({ ok: true, data: { activity: { id } } });
  });
  it("rejects missing activity and malformed completion", async () => {
    const update = await import("../../../../app/api/admin/crm/activities/[activityId]/route");
    const context = { params: Promise.resolve({ activityId: id }) };
    expect((await update.PATCH(request({ completed: "true" }, {}, "PATCH"), context)).status).toBe(400);
    expect(mocks.rpc).not.toHaveBeenCalled();
    mocks.rpc.mockResolvedValue({ data: null, error: { code: "P0002" } });
    expect((await update.PATCH(request({ completed: true }, {}, "PATCH"), context)).status).toBe(404);
  });
  it("validates pagination and invalid resource ID", async () => {
    const list = await import("../../../../app/api/admin/crm/route");
    expect((await list.GET(new Request("https://site.test/api/admin/crm?limit=201"))).status).toBe(400);
    const detail = await import("../../../../app/api/admin/crm/deals/[dealId]/route");
    expect((await detail.GET(new Request("https://site.test/api/admin/crm/deals/bad"), { params: Promise.resolve({ dealId: "bad" }) })).status).toBe(400);
  });
});
