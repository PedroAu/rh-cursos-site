import { NextResponse } from "next/server";
import { applyNoStore } from "@/lib/security-headers";
import { RequestBodyError } from "@/lib/request-body";

/** Trust configured application origin; Next can reconstruct a different internal URL.
 * Never derive public origin from visitor Host / forwarded headers.
 */
function trustedAppOrigin(request: Request): string | null {
  const configured = process.env.NEXT_PUBLIC_APP_URL;
  if (!configured) return new URL(request.url).origin;
  try {
    const url = new URL(configured);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password ||
        url.pathname !== "/" || url.search || url.hash) return null;
    return url.origin;
  } catch { return null; }
}

/** Auth mutations must come from the trusted origin, including recovery. */
export function isSameOriginMutation(request: Request): boolean {
  const expectedOrigin = trustedAppOrigin(request);
  return expectedOrigin !== null && request.headers.get("origin") === expectedOrigin &&
    [null, "same-origin", "none"].includes(request.headers.get("sec-fetch-site"));
}
export async function runAuthMutation(request: Request, operation: () => Promise<NextResponse>): Promise<NextResponse> {
  if (!isSameOriginMutation(request)) {
    return applyNoStore(NextResponse.json({ ok: false, error: "Origem da requisição não autorizada." }, { status: 403 }));
  }
  try { return applyNoStore(await operation()); }
  catch (error) {
    const status = error instanceof RequestBodyError ? error.status : 503;
    const message = error instanceof RequestBodyError ? error.message : "Auth temporariamente indisponível.";
    return applyNoStore(NextResponse.json({ ok: false, error: message }, { status }));
  }
}
