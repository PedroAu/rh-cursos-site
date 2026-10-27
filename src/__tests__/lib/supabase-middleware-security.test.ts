import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createServerClient: vi.fn(),
}));

vi.mock("@supabase/ssr", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@supabase/ssr")>();
  return { ...actual, createServerClient: mocks.createServerClient };
});

type CookieToSet = {
  name: string;
  value: string;
  options?: Record<string, unknown>;
};

async function loadConfiguredMiddleware(supabaseUrl = "https://project.supabase.co") {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", supabaseUrl);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "anon-key-for-test-only");
  vi.resetModules();
  return import("@/lib/supabase/middleware");
}

function captureSetAll(cookiesToSet: CookieToSet[]) {
  let clientOptions: Record<string, unknown> | undefined;
  mocks.createServerClient.mockImplementation(
    (_url: string, _key: string, options: Record<string, unknown>) => {
      clientOptions = options;
      const cookieAdapter = options.cookies as {
        setAll: (cookies: CookieToSet[]) => void;
      };
      return {
        auth: {
          getUser: vi.fn(async () => {
            cookieAdapter.setAll(cookiesToSet);
            return { data: { user: null }, error: null };
          }),
        },
      };
    },
  );
  return () => clientOptions;
}

describe("updateSupabaseSession — política canônica de cookies", () => {
  beforeEach(() => {
    mocks.createServerClient.mockReset();
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("E2E_LOCAL_SUPABASE", "0");
    vi.stubEnv("PLAYWRIGHT_EXTERNAL_SERVER", "0");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("protege refresh normal e reutiliza a política canônica no cliente SSR", async () => {
    const getClientOptions = captureSetAll([
      { name: "sb-project-auth-token", value: "renewed", options: { maxAge: 3600 } },
    ]);
    const { updateSupabaseSession } = await loadConfiguredMiddleware();

    const response = await updateSupabaseSession(
      new NextRequest("https://www.rhcursos.com.br/admin"),
    );

    expect(getClientOptions()?.cookieOptions).toEqual({
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
    });
    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("sb-project-auth-token=renewed");
    expect(setCookie).toContain("Max-Age=3600");
    expect(setCookie).toContain("Path=/");
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie).toContain("Secure");
    expect(setCookie).toContain("SameSite=lax");
  });

  it("protege cada fragmento e preserva a expiração/remoção emitida pelo SDK", async () => {
    captureSetAll([
      { name: "sb-project-auth-token.0", value: "", options: { maxAge: 0 } },
      { name: "sb-project-auth-token.1", value: "fragment", options: { maxAge: 7200 } },
    ]);
    const { updateSupabaseSession } = await loadConfiguredMiddleware();

    const response = await updateSupabaseSession(
      new NextRequest("https://www.rhcursos.com.br/admin", {
        headers: {
          cookie: "sb-project-auth-token.0=old-a; sb-project-auth-token.1=old-b",
        },
      }),
    );

    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("sb-project-auth-token.0=");
    expect(setCookie).toContain("Max-Age=0");
    expect(setCookie).toContain("sb-project-auth-token.1=fragment");
    expect(setCookie).toContain("Max-Age=7200");
    expect(setCookie.match(/HttpOnly/g)).toHaveLength(2);
    expect(setCookie.match(/Secure/g)).toHaveLength(2);
    expect(setCookie.match(/SameSite=lax/g)).toHaveLength(2);
  });

  it("mantém logout protegido ao expirar o cookie", async () => {
    captureSetAll([
      {
        name: "sb-project-auth-token",
        value: "",
        options: { expires: new Date(0), maxAge: 0 },
      },
    ]);
    const { updateSupabaseSession } = await loadConfiguredMiddleware();

    const response = await updateSupabaseSession(
      new NextRequest("https://www.rhcursos.com.br/auth/logout"),
    );

    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("Expires=Thu, 01 Jan 1970 00:00:00 GMT");
    expect(setCookie).toContain("Max-Age=0");
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie).toContain("Secure");
    expect(setCookie).toContain("SameSite=lax");
  });

  it("mantém HttpOnly/Lax/Path e desativa Secure somente no app E2E em loopback", async () => {
    vi.stubEnv("E2E_ALLOW_INSECURE_LOOPBACK_COOKIES", "1");
    vi.stubEnv("E2E_TARGET_KIND", "isolated-test");
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "http://127.0.0.1:3000");
    vi.stubEnv("PLAYWRIGHT_BASE_URL", "http://127.0.0.1:3000");
    captureSetAll([
      { name: "sb-local-auth-token", value: "renewed", options: { maxAge: 60 } },
    ]);
    const { updateSupabaseSession } = await loadConfiguredMiddleware("http://127.0.0.1:54321");

    const response = await updateSupabaseSession(new NextRequest("http://127.0.0.1:3000/admin"));

    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie).toContain("SameSite=lax");
    expect(setCookie).toContain("Path=/");
    expect(setCookie).not.toContain("Secure");
  });
});
