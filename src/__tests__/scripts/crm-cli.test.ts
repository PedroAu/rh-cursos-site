// @vitest-environment node
import { createServer } from "node:http";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { afterEach, describe, expect, test } from "vitest";
const exec = promisify(execFile);
const servers: ReturnType<typeof createServer>[] = [];
afterEach(async () => { await Promise.all(servers.map((server) => new Promise<void>((resolve) => server.close(() => resolve())))); servers.length = 0; });
describe("CRM CLI", () => {
  test("ajuda não exige sessão", async () => {
    const result = await exec(process.execPath, ["scripts/crm.mjs", "--help"]);
    expect(result.stdout).toContain("create-deal");
  });
  test("conclui pela API com origin e cookie sem revelar a sessão", async () => {
    const seen: { method?: string; cookie?: string; origin?: string; body?: string } = {};
    const server = createServer(async (request, response) => {
      seen.method = request.method; seen.cookie = request.headers.cookie; seen.origin = request.headers.origin;
      let body = ""; for await (const chunk of request) body += chunk; seen.body = body;
      response.setHeader("content-type", "application/json"); response.end(JSON.stringify({ ok: true, data: { activity: { completed_at: "2026-10-13T12:00:00Z" } } }));
    });
    servers.push(server); await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const address = server.address(); if (!address || typeof address === "string") throw new Error("Missing port");
    const base = `http://127.0.0.1:${address.port}`;
    const result = await exec(process.execPath, ["scripts/crm.mjs", "complete-activity", "--id", "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"], { env: { ...process.env, CRM_BASE_URL: base, CRM_SESSION_COOKIE: "session=test-private-value" } });
    expect(seen).toEqual({ method: "PATCH", cookie: "session=test-private-value", origin: base, body: '{"completed":true}' });
    expect(result.stdout).not.toContain("test-private-value");
    expect(result.stdout).toContain("completed_at");
  });
  test("nega envio de sessão por HTTP externo", async () => {
    await expect(exec(process.execPath, ["scripts/crm.mjs", "list"], { env: { ...process.env, CRM_BASE_URL: "http://example.test", CRM_SESSION_COOKIE: "session=private" } })).rejects.toMatchObject({ stderr: expect.stringContaining("URLs externas exigem HTTPS") });
  });
  test("preserva status HTTP quando o proxy retorna HTML sem revelar sessão ou corpo", async () => {
    const server = createServer((_request, response) => {
      response.statusCode = 502;
      response.setHeader("content-type", "text/html");
      response.end("<html><body>Private proxy response</body></html>");
    });
    servers.push(server);
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Missing port");
    await expect(exec(process.execPath, ["scripts/crm.mjs", "list"], {
      env: { ...process.env, CRM_BASE_URL: `http://127.0.0.1:${address.port}`, CRM_SESSION_COOKIE: "session=private-error-value" },
    })).rejects.toMatchObject({ stderr: "HTTP 502: O CRM retornou uma resposta inválida.\n" });
  });
});
