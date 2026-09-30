import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const env = new Map<string, string>();
const edgeAuthModule = "../../../supabase/functions/_shared/auth.ts";

beforeAll(() => {
  vi.stubGlobal("Deno", {
    env: {
      get: (name: string) => env.get(name),
    },
  });
});

// REC-204 Fase B: a autoridade única do Edge é `requireTrustedSsrAdmin`
// (identidade SSR + service-role). O verificador HMAC (`requireAdmin`/
// `decodeSession`/`getSessionToken`) foi removido — nenhum token HMAC autoriza.
describe("REC-204 Fase B — Edge auth via SSR trusted identity", () => {
  beforeEach(() => {
    env.clear();
    env.set("SUPABASE_SERVICE_ROLE_KEY", "service-role-test-only");
  });

  it("accepts trusted SSR identity only with both service-role credentials", async () => {
    const { hasTrustedServiceRoleChannel, requireTrustedSsrAdmin } = await import(edgeAuthModule);
    const trusted = new Request("https://edge.test/admin-resources", {
      headers: {
        authorization: "Bearer service-role-test-only",
        apikey: "service-role-test-only",
        "x-rh-ssr-admin-id": "user-test",
        "x-rh-ssr-admin-email": "rollout@example.com",
      },
    });

    expect(requireTrustedSsrAdmin(trusted)).toMatchObject({
      role: "admin",
      userId: "user-test",
      email: "rollout@example.com",
    });
    expect(hasTrustedServiceRoleChannel(trusted)).toBe(true);

    const spoofed = new Request("https://edge.test/admin-resources", {
      headers: {
        authorization: "Bearer public-key",
        apikey: "public-key",
        "x-rh-ssr-admin-id": "user-test",
        "x-rh-ssr-admin-email": "rollout@example.com",
      },
    });
    expect(requireTrustedSsrAdmin(spoofed)).toBeNull();
    expect(hasTrustedServiceRoleChannel(spoofed)).toBe(false);
  });

  it("rejects incomplete internal identity even with service-role credentials", async () => {
    const { requireTrustedSsrAdmin } = await import(edgeAuthModule);
    const request = new Request("https://edge.test/admin-resources", {
      headers: {
        authorization: "Bearer service-role-test-only",
        apikey: "service-role-test-only",
        "x-rh-ssr-admin-email": "rollout@example.com",
      },
    });

    expect(requireTrustedSsrAdmin(request)).toBeNull();
  });

  it("builds stable operation buckets from trusted server-side identity", async () => {
    const { buildTrustedAdminRateLimitKey } = await import(edgeAuthModule);
    const sessionA = {
      role: "admin" as const,
      userId: "admin-a",
      email: "shared@example.com",
      name: "Admin A",
    };
    const sessionB = { ...sessionA, userId: "admin-b" };

    expect(buildTrustedAdminRateLimitKey(sessionA, "admin-resources", "203.0.113.44")).toBe(
      "admin-resources:admin-a:203.0.113.44",
    );
    expect(buildTrustedAdminRateLimitKey(sessionA, "admin-resources", "unknown")).toBe(
      "admin-resources:admin-a:unknown",
    );
    expect(buildTrustedAdminRateLimitKey(sessionA, "admin-resources", "unknown")).not.toBe(
      buildTrustedAdminRateLimitKey(sessionB, "admin-resources", "unknown"),
    );
  });
});
