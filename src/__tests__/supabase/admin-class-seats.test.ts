// @vitest-environment node
// Executa o handler real de `admin-resources` com persistência simulada, para
// conferir o que de fato chega à tabela `turma`.
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";
import { z } from "zod";
import { beforeEach, describe, expect, it, vi } from "vitest";

const root = process.cwd();
const turmaUpsert = vi.fn();
const auditInsert = vi.fn();
const turmaResult = vi.fn();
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
    Deno: deno, Request, Response, Headers, console,
  }, { filename })(require, loadedModule, loadedModule.exports);
  return loadedModule.exports;
}

function fakeClient() {
  return {
    from: (table: string) => {
      if (table === "curso") {
        return { select: async () => ({ data: [{ id: "course-1", slug: "curso", titulo: "Curso" }], error: null }) };
      }
      if (table === "admin_audit_log") return { insert: auditInsert };
      return {
        upsert: (row: Record<string, unknown>) => {
          turmaUpsert(row);
          return { select: () => ({ single: turmaResult }) };
        },
      };
    },
  };
}

const classPayload = {
  courseId: "course-1",
  startDate: "2026-07-01",
  endDate: "2026-07-02",
  time: "09:00 às 17:00",
  modality: "Ao vivo online",
  status: "Inscrições abertas",
  totalSeats: 30,
};

function requestUpsert(payload: Record<string, unknown>, envelope: Record<string, unknown> = {}) {
  return handler(new Request("https://fixture.supabase.co/functions/v1/admin-resources", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ resource: "classes", action: "upsert", payload, ...envelope }),
  }));
}

async function upsertClass(payload: Record<string, unknown>, envelope: Record<string, unknown> = {}) {
  const response = await requestUpsert(payload, envelope);
  expect(response.status).toBe(200);
  // JSON é o que o supabase-js envia: chaves ausentes não entram no upsert.
  return JSON.parse(JSON.stringify(turmaUpsert.mock.calls.at(-1)![0])) as Record<string, unknown>;
}

beforeEach(() => {
  turmaUpsert.mockReset();
  turmaResult.mockReset().mockResolvedValue({ data: { id: "class-1" }, error: null });
  auditInsert.mockReset().mockResolvedValue({ error: null });
  load("supabase/functions/admin-resources/index.ts", {
    "../_shared/cors.ts": {
      handleOptions: () => null,
      isOriginAllowed: () => true,
      jsonResponse: (data: unknown, status: number) => new Response(JSON.stringify(data), { status }),
    },
    "../_shared/supabase.ts": { adminClient: fakeClient },
    "../_shared/auth.ts": {
      requireTrustedSsrAdmin: () => ({ userId: "admin-1", email: "admin@example.invalid" }),
      buildTrustedAdminRateLimitKey: () => "key",
    },
    "../_shared/rate-limit.ts": {
      checkRateLimit: async () => ({ allowed: true, remaining: 9, retryAfter: 0 }),
      clientIp: () => "unknown",
      rateLimitConfigs: { admin: {} },
    },
    "../_shared/lockdown.ts": { isLockdownActive: () => false },
  }, { serve: (callback: typeof handler) => { handler = callback; }, env: { get: () => undefined } });
});

describe("admin-resources class seat counter", () => {
  it("writes the typed count for a new class", async () => {
    const row = await upsertClass({ ...classPayload, manualFilledSeats: 3 });

    expect(row.vagas_preenchidas).toBe(3);
  });

  it("starts a new class at zero when no count was typed", async () => {
    const row = await upsertClass(classPayload);

    expect(row.vagas_preenchidas).toBe(0);
  });

  it("leaves the stored count alone when the admin did not change it", async () => {
    const row = await upsertClass({ ...classPayload, id: "class-1", manualFilledSeats: 5 }, { keepFilledSeats: true });

    expect(row).not.toHaveProperty("vagas_preenchidas");
    // A auditoria não pode registrar um número que não foi gravado.
    expect(auditInsert.mock.calls.at(-1)![0].payload).not.toHaveProperty("manualFilledSeats");
  });

  it("writes the count the admin changed on an existing class", async () => {
    const row = await upsertClass({ ...classPayload, id: "class-1", manualFilledSeats: 0 });

    expect(row.vagas_preenchidas).toBe(0);
  });

  it("never zeroes an existing class because the count is missing", async () => {
    const row = await upsertClass({ ...classPayload, id: "class-1" });

    expect(row).not.toHaveProperty("vagas_preenchidas");
  });

  it("ignores the keep signal on a class that does not exist yet", async () => {
    const row = await upsertClass({ ...classPayload, manualFilledSeats: 2 }, { keepFilledSeats: true });

    expect(row.vagas_preenchidas).toBe(2);
  });

  it("explains why a total below the stored count was refused", async () => {
    turmaResult.mockResolvedValue({
      data: null,
      error: { code: "23514", message: 'new row for relation "turma" violates check constraint "turma_vagas_chk"' },
    });

    const response = await requestUpsert(
      { ...classPayload, id: "class-1", totalSeats: 6, manualFilledSeats: 5 },
      { keepFilledSeats: true },
    );

    expect(response.status).toBe(409);
    expect((await response.json()).error).toMatch(/total de vagas é menor.*Recarregue/);
  });
});
