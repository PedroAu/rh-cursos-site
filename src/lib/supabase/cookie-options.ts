import type { CookieOptions } from "@supabase/ssr";

function isHttpLoopback(value: string | undefined): boolean {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" && !url.username && !url.password &&
      ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
  } catch { return false; }
}

/** A test flag alone must never weaken cookies on a deployed application. */
export function buildSsrCookieOptions(requestUrl?: string): CookieOptions {
  const isolatedLoopbackE2E = process.env.E2E_LOCAL_SUPABASE === "1" &&
    isHttpLoopback(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    isHttpLoopback(process.env.PLAYWRIGHT_BASE_URL) && isHttpLoopback(requestUrl);
  return { httpOnly: true, secure: process.env.NODE_ENV === "production" && !isolatedLoopbackE2E,
    sameSite: "lax", path: "/" };
}
