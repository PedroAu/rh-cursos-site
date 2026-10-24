// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";
import { beforeEach, describe, expect, it, vi } from "vitest";

type EdgeHandler = (request: Request) => Promise<Response>;

const root = process.cwd();
const sendTelegramNotification = vi.fn();
const logTelegramNotificationResult = vi.fn();

function loadEdgeHandler(
  file: string,
  overrides: Record<string, unknown>
): EdgeHandler {
  let handler: EdgeHandler | undefined;
  const filename = path.resolve(root, file);
  const source = ts.transpileModule(readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const loadedModule = { exports: {} };
  const require = (id: string): unknown => {
    if (id in overrides) return overrides[id];
    throw new Error(`Unexpected import in isolated Edge test: ${id}`);
  };

  vm.runInNewContext(`(function(require,module,exports){${source}\n})`, {
    Deno: {
      serve: (callback: EdgeHandler) => {
        handler = callback;
      },
    },
    Request,
    Response,
    Headers,
    TextEncoder,
    console,
  }, { filename })(require, loadedModule, loadedModule.exports);

  if (!handler) throw new Error(`Edge handler was not registered for ${file}`);
  return handler;
}

const cors = {
  handleOptions: () => null,
  isOriginAllowed: () => true,
  jsonResponse: (data: unknown, status: number, _request: Request, headers?: HeadersInit) =>
    new Response(JSON.stringify(data), { status, headers }),
};
const rateLimit = {
  checkRateLimit: async () => ({ allowed: true, remaining: 9, retryAfter: 0 }),
  clientIp: () => "unknown",
  rateLimitConfigs: { lead: {}, enrollment: {} },
};
const lockdown = { isLockdownActive: () => false, LOCKDOWN_RESPONSE_BODY: {} };
const telegram = { sendTelegramNotification, logTelegramNotificationResult };

beforeEach(() => {
  sendTelegramNotification.mockReset().mockResolvedValue({ status: "sent" });
  logTelegramNotificationResult.mockReset();
});

describe("Edge form Telegram integration", () => {
  it("notifies after a lead is persisted and preserves success if Telegram fails", async () => {
    const insert = vi.fn().mockResolvedValue({ error: null });
    const handler = loadEdgeHandler("supabase/functions/leads/index.ts", {
      "../_shared/cors.ts": cors,
      "../_shared/supabase.ts": { adminClient: () => ({ from: () => ({ insert }) }) },
      "../_shared/rate-limit.ts": rateLimit,
      "../_shared/lockdown.ts": lockdown,
      "../_shared/telegram.ts": telegram,
    });
    sendTelegramNotification.mockRejectedValueOnce(new Error("offline"));

    const response = await handler(new Request("https://fixture.invalid/functions/v1/leads", {
      method: "POST",
      headers: { origin: "https://www.rhcursos.com.br", "content-type": "application/json" },
      body: JSON.stringify({
        name: "Contato fictício",
        email: "fixture@example.invalid",
        courseInterest: "eSocial",
        origin: "Site",
      }),
    }));

    expect(response.status).toBe(201);
    expect(insert).toHaveBeenCalledOnce();
    expect(sendTelegramNotification).toHaveBeenCalledOnce();
    expect(logTelegramNotificationResult).toHaveBeenCalledWith("leads", {
      status: "network_error",
    });
  });

  it("does not notify when lead persistence fails", async () => {
    const insert = vi.fn().mockResolvedValue({ error: new Error("database unavailable") });
    const handler = loadEdgeHandler("supabase/functions/leads/index.ts", {
      "../_shared/cors.ts": cors,
      "../_shared/supabase.ts": { adminClient: () => ({ from: () => ({ insert }) }) },
      "../_shared/rate-limit.ts": rateLimit,
      "../_shared/lockdown.ts": lockdown,
      "../_shared/telegram.ts": telegram,
    });

    const response = await handler(new Request("https://fixture.invalid/functions/v1/leads", {
      method: "POST",
      headers: { origin: "https://www.rhcursos.com.br", "content-type": "application/json" },
      body: JSON.stringify({
        name: "Contato fictício",
        email: "fixture@example.invalid",
        courseInterest: "eSocial",
        origin: "Site",
      }),
    }));

    expect(response.status).toBe(500);
    expect(sendTelegramNotification).not.toHaveBeenCalled();
  });

  it("notifies only after enrollment persistence and receipt validation", async () => {
    const maybeSingle = vi.fn().mockResolvedValue({
      data: { codigo_confirmacao: "CONF-123" },
      error: null,
    });
    const adminClient = () => ({
      rpc: vi.fn().mockResolvedValue({ data: "enrollment-id", error: null }),
      from: () => ({
        select: () => ({
          eq: () => ({ maybeSingle }),
        }),
      }),
    });
    const anonClient = () => ({
      from: () => ({
        select: () => ({
          eq: () => ({
            eq: () => ({
              limit: vi.fn().mockResolvedValue({
                data: [{
                  id: "class-id",
                  curso_id: "course-id",
                  status: "Aberta",
                  vagas_restantes: 10,
                }],
                error: null,
              }),
            }),
          }),
        }),
      }),
    });
    const handler = loadEdgeHandler("supabase/functions/enrollments/index.ts", {
      "../_shared/cors.ts": cors,
      "../_shared/enrollment-errors.ts": {
        getEnrollmentErrorMessage: () => undefined,
        getEnrollmentErrorStatus: () => undefined,
      },
      "../_shared/admin-resource-errors.ts": { isAdminResourceError: () => false },
      "../_shared/enrollment-class-resolution.ts": {
        resolveEnrollmentClassIdOrThrow: () => "class-id",
      },
      "../_shared/supabase.ts": { adminClient, anonClient },
      "../_shared/rate-limit.ts": rateLimit,
      "../_shared/lockdown.ts": lockdown,
      "../_shared/telegram.ts": telegram,
      "../_shared/validation.ts": {
        enrollmentSchema: { safeParse: (data: unknown) => ({ success: true, data }) },
        enrollmentReceiptSchema: { safeParse: (data: unknown) => ({ success: true, data }) },
      },
    });

    const response = await handler(new Request("https://fixture.invalid/functions/v1/enrollments", {
      method: "POST",
      headers: { origin: "https://www.rhcursos.com.br", "content-type": "application/json" },
      body: JSON.stringify({
        studentName: "Aluno fictício",
        email: "fixture@example.invalid",
        phone: "(61) 99999-9999",
        cpf: "00000000000",
        enrollmentType: "Pessoa física",
        courseId: "course-id",
        classId: "class-id",
      }),
    }));

    expect(response.status).toBe(201);
    expect(maybeSingle).toHaveBeenCalledOnce();
    expect(sendTelegramNotification).toHaveBeenCalledWith(expect.objectContaining({
      title: "Nova inscrição no site",
      phone: "(61) 99999-9999",
    }));
    expect(logTelegramNotificationResult).toHaveBeenCalledWith("enrollments", {
      status: "sent",
    });
  });
});
