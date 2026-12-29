// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";
import { z } from "zod";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Execute the real Edge callback with synthetic persistence/notifications and
// local Zod. No Deno process, credentials, or network are used by these probes.
const root = process.cwd();
const mocks = { insert: vi.fn(), adminClient: vi.fn(), rate: vi.fn(), telegram: vi.fn() };
let handler: (request: Request) => Promise<Response>;

function load(file: string, overrides: Record<string, unknown>, deno: Record<string, unknown>): Record<string, unknown> {
  const filename = path.resolve(root, file);
  const source = ts.transpileModule(readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const loadedModule = { exports: {} };
  const require = (id: string): unknown => {
    if (id in overrides) return overrides[id];
    if (id.startsWith("https://esm.sh/zod@")) return { z };
    if (id.startsWith(".")) return load(path.resolve(path.dirname(filename), id), overrides, deno);
    throw new Error(`Unexpected import in isolated Edge test: ${id}`);
  };
  vm.runInNewContext(`(function(require,module,exports){${source}\n})`, {
    Deno: deno, Request, Response, Headers, TextDecoder, TextEncoder,
    setInterval: () => 1, setTimeout, clearTimeout, console,
    fetch: () => { throw new Error("Network forbidden in Edge security test"); },
  }, { filename })(require, loadedModule, loadedModule.exports);
  return loadedModule.exports;
}

function validLead() {
  return { name: "Contato fictício", email: "fixture@example.invalid", courseInterest: "DP", origin: "Site" };
}

function request(body: unknown, origin = "https://www.rhcursos.com.br") {
  return new Request("https://fixture.supabase.co/functions/v1/leads", {
    method: "POST", headers: { origin, "content-type": "application/json" }, body: JSON.stringify(body),
  });
}

beforeEach(() => {
  mocks.insert.mockReset().mockResolvedValue({ error: null });
  mocks.adminClient.mockReset().mockImplementation(() => ({ from: () => ({ insert: mocks.insert }) }));
  mocks.rate.mockReset().mockResolvedValue({ allowed: true, remaining: 9, retryAfter: 0 });
  mocks.telegram.mockReset().mockResolvedValue({ status: "disabled" });
  load("supabase/functions/leads/index.ts", {
    "../_shared/cors.ts": {
      handleOptions: () => null,
      isOriginAllowed: (origin: string) => origin === "https://www.rhcursos.com.br",
      jsonResponse: (data: unknown, status: number) => new Response(JSON.stringify(data), { status }),
    },
    "../_shared/supabase.ts": { adminClient: mocks.adminClient },
    "../_shared/rate-limit.ts": { checkRateLimit: mocks.rate, clientIp: () => "unknown", rateLimitConfigs: { lead: {} } },
    "../_shared/lockdown.ts": { isLockdownActive: () => false },
    "../_shared/telegram.ts": { sendTelegramNotification: mocks.telegram, logTelegramNotificationResult: () => {} },
  }, { serve: (callback: typeof handler) => { handler = callback; }, env: { get: () => undefined } });
});

describe("SEC-008 public lead Edge validation", () => {
  it.each([
    { email: "not-an-email" }, { email: "a".repeat(256) + "@example.invalid" },
    { name: { bad: true } }, { name: "   " }, { name: "x".repeat(101) },
    { type: "Administrator" }, { phone: ["11999999999"] },
    { organization: "x".repeat(201) }, { teamSize: "50" }, { teamSize: -1 }, { teamSize: 1.5 },
    { courseId: "../../admin" }, { courseInterest: "x".repeat(301) }, { origin: "x".repeat(201) },
    { preferredModality: {} }, { trainingObjective: "x".repeat(1001) },
    { trainingTheme: "x".repeat(501) }, { mainChallenges: "x".repeat(1001) },
    { message: "x".repeat(4001) }, { status_crm: "Convertido" },
  ])("rejects invalid field before privileged persistence: %j", async (override) => {
    const response = await handler(request({ ...validLead(), ...override }));
    expect(response.status).toBe(400);
    expect(mocks.adminClient).not.toHaveBeenCalled();
    expect(mocks.insert).not.toHaveBeenCalled();
  });

  it("normalizes a valid public lead and preserves type mapping", async () => {
    const response = await handler(request({ ...validLead(), name: "  Contato fictício  ", email: "FIXTURE@example.invalid", type: "Consultoria" }));
    expect(response.status).toBe(201);
    expect(mocks.insert).toHaveBeenCalledWith(expect.objectContaining({ nome: "Contato fictício", email: "fixture@example.invalid", tipo: "Mentoria", status_crm: "Novo" }));
    expect(mocks.telegram).toHaveBeenCalledWith(expect.objectContaining({
      title: "Novo contato no site",
      fields: expect.arrayContaining([{ label: "E-mail", value: "fixture@example.invalid" }]),
    }));
  });

  it("rejects an excessive directly submitted body", async () => {
    const response = await handler(request({ ...validLead(), message: "x".repeat(100_000) }));
    expect(response.status).toBe(413);
    expect(mocks.insert).not.toHaveBeenCalled();
  });

  it("stops and cancels the stream before reading the rest of an oversized body", async () => {
    let reads = 0;
    const cancel = vi.fn();
    const stream = new ReadableStream({ pull(controller) { reads += 1; if (reads <= 2) controller.enqueue(new Uint8Array(8193)); else controller.close(); }, cancel }, { highWaterMark: 0 });
    const response = await handler(new Request("https://fixture.supabase.co/functions/v1/leads", {
      method: "POST", headers: { origin: "https://www.rhcursos.com.br", "content-type": "application/json" },
      body: stream, duplex: "half",
    } as RequestInit));
    expect(response.status).toBe(413);
    expect(reads).toBe(1);
    expect(cancel).toHaveBeenCalledOnce();
    expect(mocks.insert).not.toHaveBeenCalled();
  });

  it("continues denying a foreign origin before reading or persisting", async () => {
    expect((await handler(request(validLead(), "https://attacker.invalid"))).status).toBe(403);
    expect(mocks.adminClient).not.toHaveBeenCalled();
  });

  it.each([null, [], 1, "string", true])("denies a JSON value that is not a lead object: %j", async (input) => {
    expect((await handler(request(input))).status).toBe(400);
    expect(mocks.adminClient).not.toHaveBeenCalled();
  });
});

describe("SEC-007 direct enrollment Edge body limits", () => {
  function loadEnrollmentHandler() {
    load("supabase/functions/enrollments/index.ts", {
      "../_shared/cors.ts": {
        handleOptions: () => null, isOriginAllowed: () => true,
        jsonResponse: (data: unknown, status: number) => new Response(JSON.stringify(data), { status }),
      },
      "../_shared/supabase.ts": { adminClient: mocks.adminClient, anonClient: mocks.adminClient },
      "../_shared/rate-limit.ts": { checkRateLimit: mocks.rate, clientIp: () => "unknown", rateLimitConfigs: { enrollment: {} } },
      "../_shared/lockdown.ts": { isLockdownActive: () => false },
      "../_shared/telegram.ts": { sendTelegramNotification: mocks.telegram, logTelegramNotificationResult: () => {} },
    }, { serve: (callback: typeof handler) => { handler = callback; }, env: { get: () => undefined } });
  }

  it("cancels a direct Edge stream before reading the rest of an oversized body", async () => {
    loadEnrollmentHandler();
    let reads = 0;
    const cancel = vi.fn();
    const stream = new ReadableStream({
      pull(controller) { reads += 1; if (reads <= 2) controller.enqueue(new Uint8Array(8193)); else controller.close(); }, cancel,
    }, { highWaterMark: 0 });
    const response = await handler(new Request("https://fixture.supabase.co/functions/v1/enrollments", {
      method: "POST", headers: { "content-type": "application/json", "content-length": "1" }, body: stream, duplex: "half",
    } as RequestInit));
    expect(response.status).toBe(413);
    expect(reads).toBe(1);
    expect(cancel).toHaveBeenCalledOnce();
    expect(mocks.adminClient).not.toHaveBeenCalled();
  });

  it("denies malformed JSON before database work", async () => {
    loadEnrollmentHandler();
    const response = await handler(new Request("https://fixture.supabase.co/functions/v1/enrollments", {
      method: "POST", headers: { "content-type": "application/json" }, body: "{",
    }));
    expect(response.status).toBe(400);
    expect(mocks.adminClient).not.toHaveBeenCalled();
  });

  it("notifies only after a persisted enrollment and omits CPF from the message", async () => {
    const telegram = vi.fn().mockResolvedValue({ status: "sent" });
    const rpc = vi.fn().mockResolvedValue({ data: "enrollment-fixture", error: null });
    const adminClient = vi.fn(() => ({
      rpc,
      from: () => ({
        select: () => ({
          eq: () => ({ maybeSingle: async () => ({ data: { codigo_confirmacao: "CONF-123" }, error: null }) }),
        }),
      }),
    }));
    const anonClient = vi.fn(() => ({
      from: () => ({
        select: () => ({
          eq: () => ({
            eq: () => ({ limit: async () => ({ data: [{ id: "class-fixture", curso_id: "course-fixture", status: "Aberta", vagas_restantes: 5 }], error: null }) }),
          }),
        }),
      }),
    }));
    load("supabase/functions/enrollments/index.ts", {
      "../_shared/cors.ts": {
        handleOptions: () => null, isOriginAllowed: () => true,
        jsonResponse: (data: unknown, status: number) => new Response(JSON.stringify(data), { status }),
      },
      "../_shared/supabase.ts": { adminClient, anonClient },
      "../_shared/rate-limit.ts": { checkRateLimit: mocks.rate, clientIp: () => "unknown", rateLimitConfigs: { enrollment: {} } },
      "../_shared/lockdown.ts": { isLockdownActive: () => false },
      "../_shared/telegram.ts": { sendTelegramNotification: telegram, logTelegramNotificationResult: () => {} },
    }, { serve: (callback: typeof handler) => { handler = callback; }, env: { get: () => undefined } });

    const response = await handler(new Request("https://fixture.supabase.co/functions/v1/enrollments", {
      method: "POST",
      headers: { origin: "https://www.rhcursos.com.br", "content-type": "application/json" },
      body: JSON.stringify({
        studentName: "Pessoa Fictícia", email: "fixture@example.invalid", cpf: "123.456.789-00",
        phone: "(61) 99999-9999", courseId: "course-fixture", classId: "class-fixture",
        organization: "Órgão Fictício", jobTitle: "Analista", enrollmentType: "Órgão público", notes: "",
      }),
    }));

    expect(response.status).toBe(201);
    expect(rpc).toHaveBeenCalledOnce();
    expect(telegram).toHaveBeenCalledWith(expect.objectContaining({ title: "Nova inscrição no site" }));
    expect(JSON.stringify(telegram.mock.calls[0])).not.toContain("123.456.789-00");
  });
});

describe("Turnstile on the public enrollment Edge function", () => {
  function loadEnrollmentHandler(overrides: Record<string, unknown> = {}) {
    load("supabase/functions/enrollments/index.ts", {
      "../_shared/cors.ts": {
        handleOptions: () => null, isOriginAllowed: () => true,
        jsonResponse: (data: unknown, status: number) => new Response(JSON.stringify(data), { status }),
      },
      "../_shared/supabase.ts": { adminClient: mocks.adminClient, anonClient: mocks.adminClient },
      "../_shared/rate-limit.ts": { checkRateLimit: mocks.rate, clientIp: () => "203.0.113.8", rateLimitConfigs: { enrollment: {} } },
      "../_shared/lockdown.ts": { isLockdownActive: () => false },
      "../_shared/telegram.ts": { sendTelegramNotification: mocks.telegram, logTelegramNotificationResult: () => {} },
      ...overrides,
    }, {
      serve: (callback: typeof handler) => { handler = callback; },
      env: { get: (name: string) => (name === "TURNSTILE_SECRET_KEY" ? "test-secret" : undefined) },
    });
  }

  function enrollmentRequest(token?: string) {
    return new Request("https://fixture.supabase.co/functions/v1/enrollments", {
      method: "POST",
      headers: { "content-type": "application/json", ...(token ? { "x-turnstile-token": token } : {}) },
      body: JSON.stringify({
        studentName: "Pessoa Fictícia", email: "fixture@example.invalid", cpf: "123.456.789-00",
        phone: "(61) 99999-9999", courseId: "course-fixture", classId: "class-fixture",
        organization: "", jobTitle: "", enrollmentType: "Pessoa física", notes: "",
      }),
    });
  }

  it("refuses a direct call without a token before database work", async () => {
    loadEnrollmentHandler();
    const response = await handler(enrollmentRequest());
    expect(response.status).toBe(403);
    expect(mocks.adminClient).not.toHaveBeenCalled();
  });

  it("verifies the header token for the pre-enrollment action", async () => {
    const verifyTurnstile = vi.fn().mockResolvedValue({ allowed: false, status: "rejected", reason: "fixture" });
    loadEnrollmentHandler({
      "../_shared/turnstile.ts": {
        verifyTurnstile, TURNSTILE_TOKEN_HEADER: "x-turnstile-token", TURNSTILE_REJECTED_MESSAGE: "recusado",
      },
    });
    const response = await handler(enrollmentRequest("good-token"));
    expect(response.status).toBe(403);
    expect(verifyTurnstile).toHaveBeenCalledWith({
      secret: "test-secret", token: "good-token", action: "pre_inscricao", remoteIp: "203.0.113.8",
    });
  });
});

describe("shared Edge streamed-body contract", () => {
  async function read(request: Request, limit: number) {
    const exports = load("supabase/functions/_shared/read-limited-body.ts", {}, {});
    return (exports.readLimitedBody as (request: Request, limit: number) => Promise<string | null>)(request, limit);
  }

  it("counts UTF-8 bytes, preserving multibyte characters across chunks", async () => {
    const bytes = new TextEncoder().encode("Açã");
    function body() {
      return new ReadableStream({ start(controller) { controller.enqueue(bytes.slice(0, 2)); controller.enqueue(bytes.slice(2)); controller.close(); } });
    }
    expect(await read(new Request("https://fixture.invalid", { method: "POST", body: body(), duplex: "half" } as RequestInit), 5)).toBe("Açã");
    expect(await read(new Request("https://fixture.invalid", { method: "POST", body: body(), duplex: "half" } as RequestInit), 4)).toBeNull();
  });

  it("rejects a declared oversized body without reading it", async () => {
    let reads = 0;
    const body = new ReadableStream({ pull(controller) { reads += 1; controller.close(); } }, { highWaterMark: 0 });
    const request = new Request("https://fixture.invalid", { method: "POST", headers: { "content-length": "10000" }, body, duplex: "half" } as RequestInit);
    expect(await read(request, 8192)).toBeNull();
    expect(reads).toBe(0);
  });
});

describe("SEC-006 Edge rate-limit provenance", () => {
  function clientIp(request: Request, secret = "synthetic-server-secret"): string {
    const exports = load("supabase/functions/_shared/rate-limit.ts", {
      "https://esm.sh/@supabase/supabase-js@2.106.2": { createClient: vi.fn() },
    }, { env: { get: (name: string) => name === "SUPABASE_SERVICE_ROLE_KEY" ? secret : undefined }, unrefTimer: () => {} });
    return (exports.clientIp as (request: Request) => string)(request);
  }
  it("ignores all visitor-controlled IP headers, including Cloudflare-looking headers on direct Edge calls", () => {
    const forged = new Request("https://fixture.supabase.co", { headers: { "x-rh-client-ip": "attacker", "x-forwarded-for": "attacker", "x-real-ip": "attacker", "cf-connecting-ip": "attacker" } });
    expect(clientIp(forged)).toBe("unknown");
  });
  it("accepts a BFF-resolved IP only after verifying both server credentials", () => {
    const headers = { authorization: "Bearer synthetic-server-secret", apikey: "synthetic-server-secret", "x-rh-client-ip": "203.0.113.9" };
    expect(clientIp(new Request("https://fixture.supabase.co", { headers }))).toBe("203.0.113.9");
    expect(clientIp(new Request("https://fixture.supabase.co", { headers: { ...headers, authorization: "Bearer publishable" } }))).toBe("unknown");
    expect(clientIp(new Request("https://fixture.supabase.co", { headers: { ...headers, apikey: "publishable" } }))).toBe("unknown");
    expect(clientIp(new Request("https://fixture.supabase.co", { headers }), "")).toBe("unknown");
  });
});
