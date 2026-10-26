// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
beforeEach(() => vi.stubEnv("NEXT_PUBLIC_APP_URL", ""));
afterEach(() => vi.unstubAllEnvs());

const mocks = vi.hoisted(() => ({ signIn: vi.fn(), createClient: vi.fn(), rate: vi.fn() }));
vi.mock("next/headers", () => ({ cookies: vi.fn(async () => ({ getAll: () => [], set: vi.fn() })) }));
vi.mock("@/lib/supabase/session", () => ({ isSupabaseSsrConfigured: true, createSupabaseSSRClient: mocks.createClient,
  signInSSR: mocks.signIn, signOutSSR: vi.fn().mockResolvedValue(true), readSSRSession: vi.fn() }));
vi.mock("@/lib/supabase/admin", () => ({ supabaseAdmin: null }));
vi.mock("@/lib/rate-limit", () => ({ checkRateLimit: mocks.rate, clientIp: () => "ip", rateLimitConfigs: { auth: {}, authGlobalLogout: {} } }));
const loadRoutes: Record<string, () => Promise<{ POST: (request: Request) => Promise<Response> }>> = {
  session: () => import("../../../../app/api/auth/session/route"),
  "password-recovery": () => import("../../../../app/api/auth/password-recovery/route"),
  "password-recovery/session": () => import("../../../../app/api/auth/password-recovery/session/route"),
  "password-recovery/confirm": () => import("../../../../app/api/auth/password-recovery/confirm/route"),
  "password-update": () => import("../../../../app/api/auth/password-update/route"),
};
const routes = ["session", "password-recovery", "password-recovery/session", "password-recovery/confirm", "password-update"];
function request(path: string, body: unknown, origin = "https://site.test", fetchSite = "same-origin", method = "POST") {
  return new Request(`https://site.test/api/auth/${path}`, { method, headers: { "content-type": "application/json", origin, "sec-fetch-site": fetchSite }, body: JSON.stringify(body) });
}
beforeEach(() => {
  vi.clearAllMocks();
  mocks.rate.mockResolvedValue({ allowed: true });
  mocks.signIn.mockResolvedValue({ status: "authenticated", role: "admin", email: "a@site.test", name: "Admin", aal: "aal1" });
  mocks.createClient.mockReturnValue({ auth: { resetPasswordForEmail: vi.fn().mockResolvedValue({ error: null }), exchangeCodeForSession: vi.fn().mockResolvedValue({ error: null }), verifyOtp: vi.fn().mockResolvedValue({ error: null }), setSession: vi.fn().mockResolvedValue({ error: null }), getUser: vi.fn().mockResolvedValue({ data: { user: { id: "admin" } }, error: null }), updateUser: vi.fn().mockResolvedValue({ error: null }), signOut: vi.fn() } });
});
describe("SEC-005 auth origin boundaries", () => {
  it.each(routes)("rejects cross-origin %s before session operations", async (path) => {
    const route = await loadRoutes[path]();
    const response = await route.POST(request(path, { email: "a@site.test", password: "Password123!", code: "code", accessToken: "a", refreshToken: "b" }, "https://evil.test", "cross-site"));
    expect(response.status).toBe(403);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(mocks.createClient).not.toHaveBeenCalled();
  });
  it("rejects cross-site Fetch Metadata even when Origin is matching", async () => {
    const { POST } = await import("../../../../app/api/auth/session/route");
    expect((await POST(request("session", { email: "a@site.test", password: "pw" }, "https://site.test", "cross-site"))).status).toBe(403);
  });
  it("requires Origin on auth mutation and rejects cross-origin logout", async () => {
    const { POST, DELETE } = await import("../../../../app/api/auth/session/route");
    const missing = request("session", { email: "a@site.test", password: "pw" }); missing.headers.delete("origin");
    expect((await POST(missing)).status).toBe(403);
    expect((await DELETE(request("session", {}, "https://evil.test", "cross-site", "DELETE"))).status).toBe(403);
  });
  it.each(["password-recovery/confirm", "password-recovery/session"])("preserves same-origin recovery %s", async (path) => {
    const route = await loadRoutes[path]();
    expect((await route.POST(request(path, { code: "recovery-code", accessToken: "a", refreshToken: "b" }))).status).toBe(200);
  });
});
describe("SEC-007 login validation and bounded reading", () => {
  it.each([{ email: {}, password: "pw" }, { email: "a@site.test", password: 42 }, { email: "a@site.test", password: "pw", mfaCode: {} }, { email: "a@site.test", password: "pw", role: 42 }])("rejects invalid types with 400 and no-store", async (body) => {
    const { POST } = await import("../../../../app/api/auth/session/route");
    const response = await POST(request("session", body));
    expect(response.status).toBe(400); expect(response.headers.get("cache-control")).toContain("no-store");
    expect(mocks.signIn).not.toHaveBeenCalled();
  });
  it("rejects oversized body without trusting declared length", async () => {
    const { POST } = await import("../../../../app/api/auth/session/route");
    const response = await POST(request("session", { email: "a@site.test", password: "x".repeat(100_000) }));
    expect(response.status).toBe(413); expect(mocks.signIn).not.toHaveBeenCalled();
  });
  it("cancels an over-limit stream before reading remaining chunks", async () => {
    const { POST } = await import("../../../../app/api/auth/session/route");
    const cancel = vi.fn(); let reads = 0;
    const stream = new ReadableStream({ pull(controller) { reads++; if (reads > 3) controller.close(); else controller.enqueue(new Uint8Array(20_000)); }, cancel });
    const response = await POST(new Request("https://site.test/api/auth/session", { method: "POST", headers: { origin: "https://site.test", "content-type": "application/json" }, body: stream, duplex: "half" } as RequestInit));
    expect(response.status).toBe(413); expect(cancel).toHaveBeenCalled(); expect(reads).toBeLessThanOrEqual(2);
  });
  it("keeps unexpected authentication errors generic and no-store", async () => {
    const { POST } = await import("../../../../app/api/auth/session/route");
    mocks.signIn.mockRejectedValue(new Error("private auth detail"));
    const response = await POST(request("session", { email: "a@site.test", password: "pw" }));
    expect(response.status).toBe(503); expect(response.headers.get("cache-control")).toContain("no-store"); expect(await response.text()).not.toContain("private auth detail");
  });
});
