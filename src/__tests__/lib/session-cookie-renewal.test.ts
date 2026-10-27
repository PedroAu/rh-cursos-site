// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
const mocks = vi.hoisted(() => ({ create: vi.fn() }));
vi.mock("@supabase/ssr", () => ({ createServerClient: mocks.create }));
afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });
describe("SEC-002 refreshed cookies", () => {
  it("passes hardened options and preserves flags even if refreshed attributes are weaker", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "public-test-key");
    mocks.create.mockImplementation((_url, _key, options) => ({ auth: { getUser: async () => {
      options.cookies.setAll([{ name: "sb-test-auth-token", value: "refreshed", options: { httpOnly: false, secure: false, sameSite: "none", maxAge: 3600 } }]);
      return { data: { user: { id: "1" } }, error: null };
    } } }));
    const { updateSupabaseSession } = await import("@/lib/supabase/middleware");
    const response = await updateSupabaseSession(new NextRequest("https://site.test/admin"));
    expect(mocks.create.mock.calls.at(-1)?.[2].cookieOptions).toMatchObject({ httpOnly: true, secure: true, sameSite: "lax", path: "/" });
    const cookie = response.headers.get("set-cookie");
    expect(cookie).toContain("HttpOnly"); expect(cookie).toContain("Secure"); expect(cookie).toContain("SameSite=lax"); expect(cookie).toContain("Max-Age=3600");
  });
});
