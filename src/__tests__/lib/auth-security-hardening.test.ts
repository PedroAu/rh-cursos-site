import { afterEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { buildSsrCookieOptions, readSSRSession, signInSSR } from "@/lib/supabase/session";
import { requireServerRole } from "@/lib/supabase/authorize";

const factor = { id: "totp-1", factor_type: "totp", status: "verified" };
function client(factors: unknown[] = [factor], aal = "aal1", factorsError = false, aalError = false) {
  return { from: vi.fn(() => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { role: "admin" }, error: null }) }) }) })), auth: {
    getUser: vi.fn().mockResolvedValue({ data: { user: { id: "admin-1", email: "admin@site.test", app_metadata: { role: "admin" } } }, error: null }),
    signInWithPassword: vi.fn().mockResolvedValue({ data: { user: { email: "admin@site.test", app_metadata: { role: "admin" } } }, error: null }),
    signOut: vi.fn().mockResolvedValue({ error: null }),
    mfa: { listFactors: vi.fn().mockResolvedValue({ data: { all: factors }, error: factorsError ? { message: "offline" } : null }),
      getAuthenticatorAssuranceLevel: vi.fn().mockResolvedValue({ data: { currentLevel: aal, nextLevel: aal }, error: aalError ? { message: "offline" } : null }) },
  } } as unknown as SupabaseClient;
}
afterEach(() => vi.unstubAllEnvs());
describe("SEC-003 authorization requires current assurance", () => {
  it("denies an AAL1 admin with a verified factor even when cached nextLevel is aal1", async () => {
    expect((await requireServerRole(client(), "admin")).authorized).toBe(false);
    expect(await readSSRSession(client())).toEqual({ status: "none" });
  });
  it.each(["phone", "webauthn"])("requires AAL2 for verified %s factors too", async (type) => {
    expect((await requireServerRole(client([{ ...factor, factor_type: type }]), "admin")).authorized).toBe(false);
  });
  it("allows no-factor AAL1 and verified-factor AAL2", async () => {
    expect((await requireServerRole(client([]), "admin")).authorized).toBe(true);
    expect((await requireServerRole(client([factor], "aal2"), "admin")).authorized).toBe(true);
  });
  it("denies factor lookup errors in guards and login", async () => {
    const c = client([], "aal1", true);
    expect((await requireServerRole(c, "admin")).authorized).toBe(false);
    expect(await readSSRSession(c)).toEqual({ status: "none" });
    expect(await signInSSR(c, { email: "admin@site.test", password: "pw" })).toEqual({ status: "mfa_failed" });
    expect(c.auth.signOut).toHaveBeenCalled();
  });
  it("denies assurance errors even if data contains aal2", async () => {
    expect((await requireServerRole(client([factor], "aal2", false, true), "admin")).authorized).toBe(false);
  });
  it("reads factors again when a factor is added between requests", async () => {
    const c = client([]);
    expect((await requireServerRole(c, "admin")).authorized).toBe(true);
    vi.mocked(c.auth.mfa.listFactors).mockResolvedValueOnce({ data: { all: [factor] }, error: null } as never);
    expect((await requireServerRole(c, "admin")).authorized).toBe(false);
    expect(c.auth.mfa.listFactors).toHaveBeenCalledTimes(2);
  });
});
describe("SEC-010 production cookies", () => {
  it("relaxes Secure only for an explicitly isolated E2E app with three actual loopback URLs", () => {
    vi.stubEnv("NODE_ENV", "production"); vi.stubEnv("E2E_ALLOW_INSECURE_LOOPBACK_COOKIES", "1");
    vi.stubEnv("E2E_TARGET_KIND", "isolated-test"); vi.stubEnv("NEXT_PUBLIC_APP_URL", "http://127.0.0.1:3000");
    vi.stubEnv("PLAYWRIGHT_BASE_URL", "http://127.0.0.1:3000");
    expect(buildSsrCookieOptions("http://127.0.0.1:3000/api/auth/session").secure).toBe(false);
    expect(buildSsrCookieOptions("https://site.test/api/auth/session").secure).toBe(true);
    expect(buildSsrCookieOptions().secure).toBe(true);
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "http://localhost.attacker.test");
    expect(buildSsrCookieOptions("http://127.0.0.1:3000").secure).toBe(true);
  });
  it.each(["E2E_ALLOW_INSECURE_LOOPBACK_COOKIES", "PLAYWRIGHT_EXTERNAL_SERVER"])("a %s flag cannot weaken production cookies", (flag) => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv(flag, "1");
    vi.stubEnv("E2E_TARGET_KIND", "isolated-test");
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://www.rhcursos.com.br");
    vi.stubEnv("PLAYWRIGHT_BASE_URL", "https://www.rhcursos.com.br");
    expect(buildSsrCookieOptions().secure).toBe(true);
  });
});
