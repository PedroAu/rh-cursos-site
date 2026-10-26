// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ profile: vi.fn(), getUser: vi.fn(), privileged: vi.fn(), ssr: vi.fn() }));
vi.mock("next/headers", () => ({ cookies: vi.fn(async () => ({ getAll: () => [], set: vi.fn() })) }));
vi.mock("@supabase/ssr", () => ({ createServerClient: mocks.ssr }));
vi.mock("@/lib/supabase/server", () => ({ isSupabaseServerConfigured: true, createSupabaseServerClient: mocks.privileged }));
vi.mock("@/lib/lockdown", () => ({ isLockdownActive: () => false, LOCKDOWN_RESPONSE_BODY: {} }));
beforeEach(() => {
  vi.clearAllMocks(); vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://fixture.supabase.invalid");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "public-fixture-key");
  mocks.getUser.mockResolvedValue({ data: { user: { id: "admin-fixture", email: "admin@fixture.invalid", app_metadata: { role: "admin" } } }, error: null });
  mocks.profile.mockResolvedValue({ data: { role: "admin" }, error: null });
  mocks.privileged.mockReturnValue({ marker: "privileged" });
  mocks.ssr.mockReturnValue({
    auth: { getUser: mocks.getUser, mfa: { listFactors: vi.fn().mockResolvedValue({ data: { all: [] }, error: null }), getAuthenticatorAssuranceLevel: vi.fn().mockResolvedValue({ data: { currentLevel: "aal1" }, error: null }) } },
    from: vi.fn(() => ({ select: vi.fn(() => ({ eq: vi.fn(() => ({ maybeSingle: mocks.profile })) })) })),
  });
});
afterEach(() => vi.unstubAllEnvs());
describe("profile demotion applies before service-role escalation and admin layout", () => {
  it.each(["student", "missing", "error"])("denies metadata-admin with profile %s", async (scenario) => {
    mocks.profile.mockResolvedValue({ data: scenario === "missing" ? null : { role: "student" }, error: scenario === "error" ? { message: "private" } : null });
    const { requireAdminApi } = await import("@/lib/supabase/admin-api-auth");
    const guard = await requireAdminApi();
    expect(guard.ok).toBe(false);
    expect(mocks.privileged).not.toHaveBeenCalled();
    const { getServerSession } = await import("@/lib/server-session");
    expect(await getServerSession()).toBeNull();
    expect(mocks.profile).toHaveBeenCalled();
  });
  it("allows matching admin and blocks the next operation after a profile demotion", async () => {
    const { requireAdminApi } = await import("@/lib/supabase/admin-api-auth");
    const { getServerSession } = await import("@/lib/server-session");
    expect((await requireAdminApi()).ok).toBe(true);
    expect(await getServerSession()).toMatchObject({ role: "admin" });
    expect(mocks.privileged).toHaveBeenCalledTimes(1);
    mocks.profile.mockResolvedValue({ data: { role: "student" }, error: null });
    expect((await requireAdminApi()).ok).toBe(false);
    expect(await getServerSession()).toBeNull();
    expect(mocks.privileged).toHaveBeenCalledTimes(1);
    expect(mocks.profile).toHaveBeenCalledTimes(4);
  });
});
