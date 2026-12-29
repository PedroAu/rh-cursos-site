import { cookies } from "next/headers";

import { readLimitedBody } from "@/lib/http/read-limited-body";
import { logger } from "@/lib/logger";
import { TURNSTILE_TOKEN_HEADER } from "@edge/_shared/turnstile";
import { applyNoStore } from "@/lib/security-headers";
import { requireServerRole } from "@/lib/supabase/authorize";
import {
  createSupabaseSSRClient,
  isSupabaseSsrConfigured,
  type SsrCookieAdapter,
} from "@/lib/supabase/session";

const FORWARDED_HEADERS = [
  "content-type",
  "retry-after",
  "x-ratelimit-limit",
  "x-ratelimit-remaining",
  "x-ratelimit-reset",
] as const;

const ALLOWED_FUNCTIONS = new Set(["admin-resources", "enrollments", "leads"]);
const MAX_PROXY_BODY_BYTES = 8 * 1024;

type RouteContext = {
  params: Promise<{ name: string }>;
};

type AdminResourcesAuthorization =
  | { mode: "ssr"; userId: string; email: string }
  | { mode: "denied"; status: 401 | 403 | 503; error: string };

async function getCookieAdapter(): Promise<SsrCookieAdapter> {
  const cookieStore = await cookies();
  return {
    getAll: () => cookieStore.getAll().map(({ name, value }) => ({ name, value })),
    setAll: (toSet) => {
      for (const { name, value, options } of toSet) {
        cookieStore.set(name, value, options);
      }
    },
  };
}

/**
 * REC-204 Fase B (cutover total): `admin-resources` é autorizado
 * EXCLUSIVAMENTE pela sessão Supabase SSR (`requireServerRole`). A allowlist
 * de rollout e o fallback HMAC (`x-rh-session`) foram removidos — sem sessão
 * SSR admin válida, a requisição é negada (401/403), nunca cai para HMAC.
 */
async function authorizeAdminResources(): Promise<AdminResourcesAuthorization> {
  if (!isSupabaseSsrConfigured) {
    return { mode: "denied", status: 503, error: "Auth SSR indisponível." };
  }

  const ssrClient = createSupabaseSSRClient(await getCookieAdapter());
  if (!ssrClient) {
    return { mode: "denied", status: 503, error: "Auth SSR indisponível." };
  }

  const userResult = await ssrClient.auth.getUser();
  const ssrUserId = userResult.data.user?.id ?? null;
  const ssrEmail = userResult.data.user?.email ?? null;

  const authorization = await requireServerRole(ssrClient, "admin");
  if (!authorization.authorized) {
    return {
      mode: "denied",
      status: authorization.reason === "unauthenticated" ? 401 : 403,
      error:
        authorization.reason === "unauthenticated"
          ? "Sessão inválida ou expirada."
          : "Acesso não autorizado.",
    };
  }

  if (!ssrUserId || !ssrEmail) {
    return { mode: "denied", status: 401, error: "Sessão inválida ou expirada." };
  }

  return { mode: "ssr", userId: ssrUserId, email: ssrEmail };
}

function getServerFunctionsBaseUrl(): string | null {
  const explicit = process.env.SUPABASE_FUNCTIONS_URL ?? process.env.NEXT_PUBLIC_SUPABASE_FUNCTIONS_URL;
  if (explicit) return explicit.replace(/\/$/, "");

  const supabaseUrl = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) return null;

  return `${supabaseUrl.replace(/\/$/, "")}/functions/v1`;
}

function normalizeIpAddress(value: string | null): string | null {
  const candidate = value?.trim() ?? "";
  if (!candidate || candidate.length > 45 || /[\s,%]/.test(candidate)) {
    return null;
  }

  const ipv4Parts = candidate.split(".");
  if (
    ipv4Parts.length === 4 &&
    ipv4Parts.every(
      (part) => /^\d{1,3}$/.test(part) && Number(part) >= 0 && Number(part) <= 255,
    )
  ) {
    return candidate;
  }

  if (!candidate.includes(":") || !/^[0-9a-f:.]+$/i.test(candidate)) {
    return null;
  }

  try {
    new URL(`http://[${candidate}]/`);
    return candidate;
  } catch {
    return null;
  }
}

/**
 * Cloudflare sobrescreve `cf-connecting-ip` na borda de produção. Os demais
 * headers de IP chegam do browser e nunca participam da identidade upstream.
 */
function trustedCloudflareClientIp(request: Request): string | null {
  if (process.env.NODE_ENV !== "production") {
    return null;
  }
  return normalizeIpAddress(request.headers.get("cf-connecting-ip"));
}

async function proxyRequest(request: Request, context: RouteContext) {
  const { name } = await context.params;
  if (!ALLOWED_FUNCTIONS.has(name)) {
    return new Response(JSON.stringify({ ok: false, error: "Função não encontrada." }), { status: 404, headers: { "Content-Type": "application/json" } });
  }
  const baseUrl = getServerFunctionsBaseUrl();

  if (!baseUrl) {
    return new Response(JSON.stringify({ ok: false, error: "Supabase Functions não configurado." }), {
      status: 503,
      headers: { "Content-Type": "application/json" },
    });
  }

  const upstreamUrl = new URL(`${baseUrl.replace(/\/$/, "")}/${name}`);

  const adminAuthorization =
    name === "admin-resources" ? await authorizeAdminResources() : null;

  if (adminAuthorization?.mode === "denied") {
    return new Response(
      JSON.stringify({ ok: false, error: adminAuthorization.error }),
      {
        status: adminAuthorization.status,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  const requestContentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (request.method !== "GET" && !requestContentType.startsWith("application/json")) {
    return new Response(JSON.stringify({ ok: false, error: "Content-Type deve ser application/json." }), { status: 415, headers: { "Content-Type": "application/json" } });
  }
  const rawBody = request.method === "GET" ? null : await readLimitedBody(request, MAX_PROXY_BODY_BYTES);
  if (request.method !== "GET" && rawBody === null) {
    return new Response(JSON.stringify({ ok: false, error: "Corpo da requisição excede o tamanho máximo permitido ou é inválido." }), { status: 413, headers: { "Content-Type": "application/json" } });
  }
  const body = rawBody ?? undefined;

  const trustedClientIp = trustedCloudflareClientIp(request);

  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  const turnstileToken = request.headers.get(TURNSTILE_TOKEN_HEADER);
  if (turnstileToken) headers.set(TURNSTILE_TOKEN_HEADER, turnstileToken);
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    return new Response(JSON.stringify({ ok: false, error: "Canal interno indisponível." }), {
      status: 503,
      headers: { "Content-Type": "application/json" },
    });
  }
  headers.set("authorization", `Bearer ${serviceRoleKey}`);
  headers.set("apikey", serviceRoleKey);
  if (adminAuthorization?.mode === "ssr") {
    headers.set("x-rh-ssr-admin-id", adminAuthorization.userId);
    headers.set("x-rh-ssr-admin-email", adminAuthorization.email);
  }
  const origin = request.headers.get("origin") ?? new URL(request.url).origin;
  if (origin) headers.set("origin", origin);

  if (trustedClientIp) {
    headers.set("x-rh-client-ip", trustedClientIp);
  }

  let upstream: Response;
  try {
    upstream = await fetch(upstreamUrl, {
      method: request.method,
      headers,
      body,
      // Workerd rejects `redirect: "error"` before exposing the response.
      // Keep the private apikey on this single request and reject any 3xx below.
      redirect: "manual",
    });
  } catch {
    logger.error("functions_proxy_transport_error", {
      method: request.method,
      functionName: name,
    });
    return new Response(
      JSON.stringify({
        ok: false,
        error: "Não foi possível conectar ao serviço do Supabase.",
      }),
      {
        status: 502,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  if (upstream.status >= 300 && upstream.status < 400) {
    logger.error("functions_proxy_upstream_redirect_rejected", {
      method: request.method,
      functionName: name,
      status: upstream.status,
    });
    return new Response(
      JSON.stringify({
        ok: false,
        error: "Não foi possível conectar ao serviço do Supabase.",
      }),
      {
        status: 502,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  const responseHeaders = new Headers();
  for (const key of FORWARDED_HEADERS) {
    const value = upstream.headers.get(key);
    if (value) responseHeaders.set(key, value);
  }

  return new Response(await upstream.text(), {
    status: upstream.status,
    headers: responseHeaders,
  });
}

// REC-408: toda resposta do BFF autenticado é `no-store` (AC4), inclusive
// 401/403/503 e a resposta do upstream — headers de cache do upstream não são
// propagados (FORWARDED_HEADERS não inclui cache-control) e o contrato no-store
// é fixado aqui, no ponto único de saída, sem alterar a autorização (AC7).
export async function GET(request: Request, context: RouteContext) {
  return applyNoStore(await proxyRequest(request, context));
}

export async function POST(request: Request, context: RouteContext) {
  return applyNoStore(await proxyRequest(request, context));
}

export async function DELETE(request: Request, context: RouteContext) {
  return applyNoStore(await proxyRequest(request, context));
}
