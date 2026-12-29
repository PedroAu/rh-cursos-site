// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { verifyTurnstile } from "@edge/_shared/turnstile";

const SECRET = "test-secret";

function siteverify(body: unknown, status = 200) {
  return vi.fn(async () => new Response(JSON.stringify(body), { status }));
}

function verify(overrides: Partial<Parameters<typeof verifyTurnstile>[0]> = {}) {
  return verifyTurnstile({
    secret: SECRET,
    token: "token-1",
    action: "checkout",
    remoteIp: "203.0.113.8",
    fetchImpl: siteverify({ success: true, action: "checkout" }),
    ...overrides,
  });
}

describe("verifyTurnstile", () => {
  it.each([undefined, "", "   "])("stays off without a secret (%j), without calling Cloudflare", async (secret) => {
    const fetchImpl = siteverify({ success: false });
    await expect(verify({ secret, token: undefined, fetchImpl })).resolves.toMatchObject({ allowed: true, status: "disabled" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it.each([undefined, "", "x".repeat(2049)])("rejects a missing or oversized token without calling Cloudflare", async (token) => {
    const fetchImpl = siteverify({ success: true });
    await expect(verify({ token, fetchImpl })).resolves.toMatchObject({ allowed: false, status: "rejected" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("sends the secret, token and visitor IP to siteverify", async () => {
    const fetchImpl = siteverify({ success: true, action: "checkout" });
    await expect(verify({ fetchImpl })).resolves.toMatchObject({ allowed: true, status: "verified" });
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://challenges.cloudflare.com/turnstile/v0/siteverify");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual({ secret: SECRET, response: "token-1", remoteip: "203.0.113.8" });
  });

  it("omits an unknown visitor IP", async () => {
    const fetchImpl = siteverify({ success: true });
    await verify({ remoteIp: "unknown", fetchImpl });
    const [, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(String(init.body))).not.toHaveProperty("remoteip");
  });

  // As chaves de teste da Cloudflare não devolvem `action`.
  it("accepts a success response that carries no action", async () => {
    await expect(verify({ fetchImpl: siteverify({ success: true }) })).resolves.toMatchObject({ allowed: true });
  });

  it("rejects a token issued for another form", async () => {
    await expect(verify({ fetchImpl: siteverify({ success: true, action: "pre_inscricao" }) }))
      .resolves.toMatchObject({ allowed: false, reason: "action-mismatch" });
  });

  it.each(["invalid-input-response", "timeout-or-duplicate", "bad-request"])("rejects %s", async (code) => {
    await expect(verify({ fetchImpl: siteverify({ success: false, "error-codes": [code] }) }))
      .resolves.toMatchObject({ allowed: false, status: "rejected", reason: code });
  });

  it.each([
    ["a network failure", vi.fn(async () => { throw new TypeError("offline"); })],
    ["a non-JSON response", vi.fn(async () => new Response("<html>", { status: 502 }))],
    ["an unexpected body", siteverify({ ok: true }, 500)],
    ["an internal error", siteverify({ success: false, "error-codes": ["internal-error"] })],
    ["a wrong secret", siteverify({ success: false, "error-codes": ["invalid-input-secret"] })],
  ])("lets the request through on %s", async (_label, fetchImpl) => {
    await expect(verify({ fetchImpl })).resolves.toMatchObject({ allowed: true, status: "unavailable" });
  });
});
