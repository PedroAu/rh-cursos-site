import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const originalEnv = {
  SUPABASE_FUNCTIONS_URL: process.env.SUPABASE_FUNCTIONS_URL,
  NEXT_PUBLIC_SUPABASE_FUNCTIONS_URL: process.env.NEXT_PUBLIC_SUPABASE_FUNCTIONS_URL,
  SUPABASE_URL: process.env.SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
};

describe("app/api/functions/[name] route", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    process.env.SUPABASE_FUNCTIONS_URL = "";
    process.env.NEXT_PUBLIC_SUPABASE_FUNCTIONS_URL = "";
    process.env.SUPABASE_URL = "";
    process.env.NEXT_PUBLIC_SUPABASE_URL = "";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role-test-only";
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    process.env.SUPABASE_FUNCTIONS_URL = originalEnv.SUPABASE_FUNCTIONS_URL;
    process.env.NEXT_PUBLIC_SUPABASE_FUNCTIONS_URL = originalEnv.NEXT_PUBLIC_SUPABASE_FUNCTIONS_URL;
    process.env.SUPABASE_URL = originalEnv.SUPABASE_URL;
    process.env.NEXT_PUBLIC_SUPABASE_URL = originalEnv.NEXT_PUBLIC_SUPABASE_URL;
    process.env.SUPABASE_SERVICE_ROLE_KEY = originalEnv.SUPABASE_SERVICE_ROLE_KEY;
  });

  it("prefers server-side functions url and discards browser-controlled IP headers", async () => {
    process.env.SUPABASE_FUNCTIONS_URL = "https://server-functions.example.com/functions/v1";
    process.env.NEXT_PUBLIC_SUPABASE_FUNCTIONS_URL = "https://public-functions.example.com/functions/v1";

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: {
          "content-type": "application/json",
          "cf-connecting-ip": "203.0.113.200",
          "x-forwarded-for": "203.0.113.201",
          "x-real-ip": "203.0.113.202",
          "x-rh-client-ip": "203.0.113.203",
        },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("../../../../app/api/functions/[name]/route");

    // Função de passthrough (não-admin): sem autorização SSR, apenas repasse.
    // REC-204 Fase B removeu o encaminhamento de `x-rh-session`.
    const response = await POST(
      new Request("http://localhost/api/functions/leads", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: "Bearer publishable",
          apikey: "publishable",
          "x-rh-client-ip": "198.51.100.10",
          "x-forwarded-for": "198.51.100.11",
          "x-real-ip": "198.51.100.12",
        },
        body: JSON.stringify({ resource: "leads", action: "list" }),
      }),
      { params: Promise.resolve({ name: "leads" }) }
    );

    expect(fetchMock).toHaveBeenCalledWith(
      new URL("https://server-functions.example.com/functions/v1/leads"),
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ resource: "leads", action: "list" }),
        headers: expect.any(Headers),
      })
    );

    const headers = fetchMock.mock.calls[0]?.[1]?.headers as Headers;
    expect(headers.get("authorization")).toBe("Bearer service-role-test-only");
    expect(headers.get("apikey")).toBe("service-role-test-only");
    expect(headers.has("x-rh-session")).toBe(false);
    expect(headers.get("origin")).toBe("http://localhost");
    expect(headers.has("x-rh-client-ip")).toBe(false);
    expect(headers.has("x-forwarded-for")).toBe(false);
    expect(headers.has("x-real-ip")).toBe(false);
    expect(headers.has("cf-connecting-ip")).toBe(false);
    expect(response.headers.has("x-rh-client-ip")).toBe(false);
    expect(response.headers.has("x-forwarded-for")).toBe(false);
    expect(response.headers.has("x-real-ip")).toBe(false);
    expect(response.headers.has("cf-connecting-ip")).toBe(false);
  });

  it("forwards only a valid Cloudflare edge IP in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    process.env.SUPABASE_FUNCTIONS_URL = "https://server-functions.example.com/functions/v1";
    const fetchMock = vi.fn().mockImplementation(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("../../../../app/api/functions/[name]/route");
    await POST(
      new Request("https://www.rhcursos.com.br/api/functions/leads", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "cf-connecting-ip": "203.0.113.44",
          "x-rh-client-ip": "198.51.100.10",
          "x-forwarded-for": "198.51.100.11",
          "x-real-ip": "198.51.100.12",
        },
        body: JSON.stringify({ name: "Test" }),
      }),
      { params: Promise.resolve({ name: "leads" }) },
    );

    const headers = fetchMock.mock.calls[0]?.[1]?.headers as Headers;
    expect(headers.get("x-rh-client-ip")).toBe("203.0.113.44");
    expect(headers.has("cf-connecting-ip")).toBe(false);
    expect(headers.has("x-forwarded-for")).toBe(false);
    expect(headers.has("x-real-ip")).toBe(false);
  });

  it("uses the same conservative fallback for forged or invalid origin headers", async () => {
    vi.stubEnv("NODE_ENV", "production");
    process.env.SUPABASE_FUNCTIONS_URL = "https://server-functions.example.com/functions/v1";
    const fetchMock = vi.fn().mockImplementation(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("../../../../app/api/functions/[name]/route");
    for (const spoofed of ["198.51.100.1", "198.51.100.2"]) {
      await POST(
        new Request("https://www.rhcursos.com.br/api/functions/leads", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "cf-connecting-ip": "not-an-ip",
            "x-rh-client-ip": spoofed,
            "x-forwarded-for": spoofed,
            "x-real-ip": spoofed,
          },
          body: JSON.stringify({ name: "Test" }),
        }),
        { params: Promise.resolve({ name: "leads" }) },
      );
    }

    for (const call of fetchMock.mock.calls) {
      const headers = call[1]?.headers as Headers;
      expect(headers.has("cf-connecting-ip")).toBe(false);
      expect(headers.has("x-rh-client-ip")).toBe(false);
      expect(headers.has("x-forwarded-for")).toBe(false);
      expect(headers.has("x-real-ip")).toBe(false);
    }
  });

  it("falls back to supabase url when no explicit functions host exists", async () => {
    process.env.SUPABASE_URL = "https://project-ref.supabase.co";

    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const { GET } = await import("../../../../app/api/functions/[name]/route");

    const response = await GET(new Request("http://localhost/api/functions/leads"), {
      params: Promise.resolve({ name: "leads" }),
    });

    expect(fetchMock.mock.calls[0]?.[0]).toEqual(
      new URL("https://project-ref.supabase.co/functions/v1/leads")
    );
    // REC-408 (AC4): a resposta do BFF autenticado é no-store, sem propagar cache do upstream.
    expect(response.headers.get("Cache-Control")).toContain("no-store");
  });

  it("forwards DELETE requests to the upstream functions host", async () => {
    process.env.SUPABASE_FUNCTIONS_URL = "https://server-functions.example.com/functions/v1";

    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const { DELETE } = await import("../../../../app/api/functions/[name]/route");

    await DELETE(
      new Request("http://localhost/api/functions/leads", {
        method: "DELETE",
        headers: {
          "content-type": "application/json",
          authorization: "Bearer publishable",
          apikey: "publishable",
        },
        body: JSON.stringify({ resource: "leads", action: "delete", id: "lead-1" }),
      }),
      { params: Promise.resolve({ name: "leads" }) }
    );

    expect(fetchMock).toHaveBeenCalledWith(
      new URL("https://server-functions.example.com/functions/v1/leads"),
      expect.objectContaining({
        method: "DELETE",
        body: JSON.stringify({ resource: "leads", action: "delete", id: "lead-1" }),
      })
    );
  });

  it("returns 503 when no functions host is configured", async () => {
    const { POST } = await import("../../../../app/api/functions/[name]/route");

    const response = await POST(
      new Request("http://localhost/api/functions/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: "Test" }),
      }),
      { params: Promise.resolve({ name: "leads" }) }
    );

    expect(response.status).toBe(503);
    // REC-408 (AC4): erros do BFF (inclusive 503) também são no-store.
    expect(response.headers.get("Cache-Control")).toContain("no-store");
    const body = await response.json();
    expect(body).toEqual({ ok: false, error: "Supabase Functions não configurado." });
  });
});
