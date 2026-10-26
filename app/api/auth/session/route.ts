import { runAuthMutation } from "@/lib/auth-request";
import { readLimitedBody, readLimitedJson, RequestBodyError } from "@/lib/request-body";
import { z } from "zod";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { type DashboardRole, getCookieOptions, normalizeDashboardRole } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { applyNoStore } from "@/lib/security-headers";
import { checkRateLimit, clientIp, rateLimitConfigs } from "@/lib/rate-limit";
import { getDefaultDashboardPath } from "@/lib/session-routing";
import { supabaseAdmin } from "@/lib/supabase/admin";
import {
  createSupabaseSSRClient,
  isSupabaseSsrConfigured,
  readSSRSession,
  signInSSR,
  signOutSSR,
  type SsrCookieAdapter,
} from "@/lib/supabase/session";

const GLOBAL_SIGNOUT_TIMEOUT_MS = 1_500;

/**
 * REC-204 Fase B (cutover total, forward-only):
 * O login é EXCLUSIVAMENTE Supabase SSR. A emissão de sessão HMAC própria
 * (`encodeSession`) e a allowlist de rollout foram removidas. Um cookie HMAC
 * legado (`rh_cursos_demo_session`) não é mais decodificado nem aceito — a
 * ausência de sessão SSR válida resulta em 401. O cookie legado é limpo de
 * forma defensiva para que não possa ser reapresentado.
 */
const LEGACY_SESSION_COOKIE = "rh_cursos_demo_session";

async function getSsrCookieAdapter(requestUrl?: string): Promise<SsrCookieAdapter> {
  const cookieStore = await cookies();
  return {
    requestUrl,
    getAll: () => cookieStore.getAll().map(({ name, value }) => ({ name, value })),
    setAll: (toSet) => {
      for (const { name, value, options } of toSet) cookieStore.set(name, value, options);
    },
  };
}

function toSessionPayload(session: {
  role: DashboardRole;
  email: string;
  name: string;
}) {
  return {
    role: session.role,
    email: session.email,
    name: session.name,
  } as const;
}

function clearLegacySessionCookie(response: NextResponse) {
  response.cookies.set(LEGACY_SESSION_COOKIE, "", { ...getCookieOptions(), maxAge: 0 });
  return response;
}

// REC-408: todo retorno das rotas de sessão é `no-store` (AC3). Os handlers
// exportados delegam à implementação e aplicam o contrato de cache no único
// ponto de saída, cobrindo sucesso, erro, logout, MFA e rate limit sem alterar
// payload, status ou o fluxo de autorização (REC-204 Fase B intocado — AC7).
export async function GET(request: Request) {
  return applyNoStore(await handleGet(request));
}

export async function POST(request: Request) {
  return runAuthMutation(request, () => handlePost(request));
}

export async function DELETE(request: Request) {
  return runAuthMutation(request, () => handleDelete(request));
}

async function handleGet(request?: Request) {
  if (isSupabaseSsrConfigured) {
    const ssrClient = createSupabaseSSRClient(await getSsrCookieAdapter(request?.url));
    if (ssrClient) {
      const ssrSession = await readSSRSession(ssrClient);
      if (ssrSession.status === "active" && ssrSession.role) {
        return NextResponse.json({
          ok: true,
          authMode: "ssr",
          session: toSessionPayload({
            role: ssrSession.role,
            email: ssrSession.email,
            name: ssrSession.name,
          }),
          token: null,
          rotated: false,
          supabaseSession: null,
        });
      }
    }
  }

  // Sem sessão SSR válida: token HMAC legado não é honrado (AC6). 401 fail-closed.
  return clearLegacySessionCookie(
    NextResponse.json({ ok: false, error: "Sessao invalida ou expirada." }, { status: 401 })
  );
}

async function handlePost(request: Request) {
  const body = await readLoginBody(request);

  const role = typeof body?.role === "string" ? normalizeDashboardRole(body.role) : undefined;
  const email = body?.email?.trim() ?? "";
  const password = body?.password ?? "";
  const mfaCode = typeof body?.mfaCode === "string" ? body.mfaCode.trim() : undefined;

  if ((body?.role && !role) || !email || !password) {
    return NextResponse.json({ ok: false, error: "Dados de login invalidos." }, { status: 400 });
  }

  const rate = await checkRateLimit(`auth:${clientIp(request)}`, rateLimitConfigs.auth);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "Muitas tentativas. Tente novamente mais tarde." },
      {
        status: 429,
        headers: {
          "Retry-After": String(rate.retryAfter)
        }
      }
    );
  }

  if (!isSupabaseSsrConfigured) {
    return NextResponse.json({ ok: false, error: "Auth indisponivel." }, { status: 503 });
  }
  const ssrClient = createSupabaseSSRClient(await getSsrCookieAdapter(request?.url));
  if (!ssrClient) {
    return NextResponse.json({ ok: false, error: "Auth indisponivel." }, { status: 503 });
  }

  const result = await signInSSR(ssrClient, { email, password, role: role ?? null, mfaCode });
  if (result.status === "mfa_required" || result.status === "mfa_failed") {
    return clearLegacySessionCookie(NextResponse.json(
      {
        ok: false,
        authMode: "ssr",
        mfaRequired: true,
        error:
          result.status === "mfa_required"
            ? "Verificacao MFA obrigatoria."
            : "Codigo MFA invalido ou expirado.",
      },
      { status: 401 }
    ));
  }
  if (result.status !== "authenticated") {
    const status = result.status === "unauthorized" ? 403 : result.status === "unconfigured" ? 503 : 401;
    return NextResponse.json(
      { ok: false, authMode: "ssr", error: status === 403 ? "Acesso nao autorizado." : "Credenciais invalidas." },
      { status }
    );
  }

  const response = NextResponse.json({
    ok: true,
    authMode: "ssr",
    session: toSessionPayload(result),
    token: null,
    rotated: false,
    supabaseSession: null,
    aal: result.aal,
  });
  response.headers.set("x-rh-dashboard-path", getDefaultDashboardPath(result.role));
  return clearLegacySessionCookie(response);
}

async function handleDelete(request: Request) {
  const body = request.body ? (await readLimitedJson(request)) as { accessToken?: unknown } | null : null;
  const accessToken = typeof body?.accessToken === "string" ? body.accessToken : undefined;
  let mode: "global" | "local-only" = "local-only";
  let revoked = false;

  if (isSupabaseSsrConfigured) {
    const ssrClient = createSupabaseSSRClient(await getSsrCookieAdapter(request?.url));
    if (ssrClient) {
      // A sessão SSR já contém o refresh token no servidor; não é necessário
      // expor access_token ao browser para solicitar logout global.
      revoked = (await signOutSSR(ssrClient)) === true;
      if (revoked) mode = "global";
    }
  }

  if (!revoked && accessToken && supabaseAdmin) {
    const rate = await checkRateLimit(
      `auth-logout-global:${clientIp(request)}`,
      rateLimitConfigs.authGlobalLogout
    );

    if (!rate.allowed) {
      logger.warn("Revogacao global ignorada por rate limit; seguindo com logout local-only.", {
        route: "api/auth/session"
      });
    } else {
      let timeoutId: ReturnType<typeof setTimeout> | undefined;

      try {
        const { error } = await Promise.race([
          supabaseAdmin.auth.admin.signOut(accessToken, "global"),
          new Promise<never>((_, reject) => {
            timeoutId = setTimeout(() => {
              reject(new Error(`Timeout na revogacao global apos ${GLOBAL_SIGNOUT_TIMEOUT_MS}ms.`));
            }, GLOBAL_SIGNOUT_TIMEOUT_MS);
          })
        ]);

        if (error) {
          logger.error("Falha ao revogar sessoes globais", {
            err: error,
            route: "api/auth/session"
          });
          // Fallback: segue para limpar apenas o cookie local (logout nao deve falhar).
        } else {
          mode = "global";
          revoked = true;
        }
      } catch (error) {
        logger.error("Erro ao revogar sessoes globais", {
          err: error,
          route: "api/auth/session"
        });
        // Fallback: segue para limpar apenas o cookie local (logout nao deve falhar).
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
      }
    }
  }

  const response = NextResponse.json({ ok: true, mode, revoked });
  return clearLegacySessionCookie(response);
}

const loginSchema = z.object({
  role: z.enum(["admin", "instructor", "student"]).optional(),
  email: z.string().trim().max(254).email(),
  password: z.string().min(1).max(1024),
  mfaCode: z.string().trim().regex(/^\d{6}$/).optional(),
}).strict();

async function readLoginBody(request: Request): Promise<z.infer<typeof loginSchema>> {
  const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  const rawBody = await readLimitedBody(request);
  let body: unknown;
  if (contentType === "application/json") {
    try { body = JSON.parse(rawBody); } catch { throw new RequestBodyError(400, "JSON inválido."); }
  } else if (contentType === "application/x-www-form-urlencoded" || contentType === "multipart/form-data") {
    let entries: [string, FormDataEntryValue | string][];
    if (contentType === "multipart/form-data") {
      try {
        const bounded = new Request(request.url, { method: "POST", headers: request.headers, body: rawBody });
        entries = Array.from((await bounded.formData()).entries());
      } catch { throw new RequestBodyError(400, "Formulário inválido."); }
    } else entries = Array.from(new URLSearchParams(rawBody).entries());
    const seen = new Set<string>();
    for (const [key, value] of entries) {
      if (seen.has(key) || typeof value !== "string") throw new RequestBodyError(400, "Dados de login inválidos.");
      seen.add(key);
    }
    body = Object.fromEntries(entries.filter(([key, value]) => !(["role", "mfaCode"].includes(key) && value === "")));
  } else throw new RequestBodyError(415, "Formato de login não suportado.");
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) throw new RequestBodyError(400, "Dados de login inválidos.");
  return parsed.data;
}
