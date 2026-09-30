import { describe, expect, it } from "vitest";

import { resolveRateLimitClientIp } from "../../../supabase/functions/_shared/rate-limit-identity.ts";

describe("Edge rate-limit client identity", () => {
  it("accepts only the BFF-reconstructed IP on a trusted service channel", () => {
    const request = new Request("https://edge.test/leads", {
      headers: {
        "cf-connecting-ip": "203.0.113.44",
        "x-forwarded-for": "198.51.100.10, 198.51.100.11",
        "x-real-ip": "198.51.100.12",
        "x-rh-client-ip": "198.51.100.13",
      },
    });

    expect(resolveRateLimitClientIp(request, true)).toBe("198.51.100.13");
  });

  it("never uses any browser header for an untrusted public request", () => {
    const first = new Request("https://edge.test/leads", {
      headers: { "x-rh-client-ip": "198.51.100.10" },
    });
    const second = new Request("https://edge.test/leads", {
      headers: { "x-rh-client-ip": "198.51.100.11" },
    });

    expect(resolveRateLimitClientIp(first, false)).toBe("unknown");
    expect(resolveRateLimitClientIp(second, false)).toBe("unknown");
  });

  it("does not trust Cloudflare or forwarded headers without channel authentication", () => {
    const request = new Request("https://edge.test/enrollments", {
      headers: {
        "cf-connecting-ip": "203.0.113.44",
        "x-forwarded-for": "198.51.100.10, 198.51.100.11",
      },
    });

    expect(resolveRateLimitClientIp(request, false)).toBe("unknown");
  });

  it("falls back to one stable conservative bucket for malformed or absent signals", () => {
    const malformed = new Request("https://edge.test/leads", {
      headers: {
        "cf-connecting-ip": "not-an-ip",
        "x-forwarded-for": "attacker-selected",
        "x-real-ip": "also-not-an-ip",
      },
    });
    const absent = new Request("https://edge.test/leads");

    expect(resolveRateLimitClientIp(malformed, true)).toBe("unknown");
    expect(resolveRateLimitClientIp(absent, true)).toBe("unknown");
  });
});
