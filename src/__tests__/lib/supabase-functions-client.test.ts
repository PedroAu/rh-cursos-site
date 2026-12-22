import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

async function loadConfiguredClient() {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://project.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "anon-key-for-test-only");
  vi.resetModules();
  return import("@/lib/supabase/functions-client");
}

describe("invokeFunction — browser trust boundary", () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("uses the same-origin BFF without generating or persisting a pseudo-IP", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const getItem = vi.fn();
    const setItem = vi.fn();
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: {
        clear: vi.fn(),
        getItem,
        key: vi.fn(),
        removeItem: vi.fn(),
        setItem,
        length: 0,
      },
    });
    const { invokeFunction } = await loadConfiguredClient();

    await invokeFunction("leads", { body: { name: "Test" } });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("/api/functions/leads");
    const headers = new Headers(init.headers);
    expect(headers.has("x-rh-client-ip")).toBe(false);
    expect(headers.has("x-forwarded-for")).toBe(false);
    expect(headers.has("x-real-ip")).toBe(false);
    expect(headers.has("cf-connecting-ip")).toBe(false);
    expect(getItem).not.toHaveBeenCalled();
    expect(setItem).not.toHaveBeenCalled();
  });

  it("envia cabeçalhos extras sem perder os de autenticação", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const { invokeFunction } = await loadConfiguredClient();

    await invokeFunction("enrollments", { body: {}, headers: { "x-turnstile-token": "token-1" } });

    const headers = new Headers((fetchMock.mock.calls[0]?.[1] as RequestInit).headers);
    expect(headers.get("x-turnstile-token")).toBe("token-1");
    expect(headers.get("apikey")).toBe("anon-key-for-test-only");
  });
});
