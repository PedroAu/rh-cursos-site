// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isSameOriginMutation } from "@/lib/auth-request";
beforeEach(() => { vi.stubEnv("NODE_ENV", "production"); vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://site.test"); });
afterEach(() => vi.unstubAllEnvs());
function request(origin = "https://site.test", site = "same-origin", url = "http://localhost:3117/api/auth/session") {
  return new Request(url, { method: "POST", headers: { origin, host: "site.test", "x-forwarded-host": "attacker.invalid", "sec-fetch-site": site } });
}
describe("auth uses configured public origin behind the Next server", () => {
  it("accepts public same-origin requests even when Next reconstructs an internal URL", () => {
    expect(isSameOriginMutation(request())).toBe(true);
  });
  it("accepts a configured loopback harness origin despite a different internal loopback host", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "http://127.0.0.1:3117");
    expect(isSameOriginMutation(request("http://127.0.0.1:3117"))).toBe(true);
  });
  it("does not fall back to request.url when production has a different configured public origin", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://other-site.test");
    expect(isSameOriginMutation(request("https://site.test", "same-origin", "https://site.test/api/auth/session"))).toBe(false);
  });
  it.each(["cross-site", "same-site"])("rejects %s Fetch Metadata even for the public origin", (site) => {
    expect(isSameOriginMutation(request("https://site.test", site))).toBe(false);
  });
  it("ignores attacker-controlled Host and forwarded host", () => {
    const req = request("https://attacker.invalid"); req.headers.set("host", "attacker.invalid");
    expect(isSameOriginMutation(req)).toBe(false);
  });
  it.each(["not-a-url", "ftp://site.test", "https://user:pass@site.test", "https://site.test/path", "https://site.test?query=1"])("fails closed on malformed configuration %s", (value) => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", value);
    expect(isSameOriginMutation(request("https://site.test", "same-origin", "https://site.test/api/auth/session"))).toBe(false);
  });
  it("rejects absent Origin even when configured URL is invalid", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "invalid");
    const req = request(); req.headers.delete("origin");
    expect(isSameOriginMutation(req)).toBe(false);
  });
  it("uses the request origin only when the configured public URL is absent", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "");
    expect(isSameOriginMutation(request("https://site.test", "same-origin", "https://site.test/api/auth/session"))).toBe(true);
    expect(isSameOriginMutation(request("https://site.test"))).toBe(false);
  });
});
