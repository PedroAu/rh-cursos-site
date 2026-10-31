import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { applySecurityHeaders, buildContentSecurityPolicy } from "@/lib/security-headers";
import { usesStrictPageCsp } from "@/lib/security/csp-scope";
import {
  requiresSupabaseSession,
  updateSupabaseSession,
} from "@/lib/supabase/middleware";

const CANONICAL_HOST = "www.rhcursos.com.br";
const APEX_HOST = "rhcursos.com.br";
// Matches only the legacy URLs classified as high-confidence 404
// replacements. Keep this map exact: broad pattern redirects can conceal
// unrelated content or turn a useful 404 into an incorrect destination.
const LEGACY_REDIRECTS: Readonly<Record<string, string>> = {
  "/agenda-cursos": "/agenda/",
  "/curso-departamento-pessoal": "/cursos/curso-de-departamento-pessoal-na-pratica-formacao-completa-em-rotinas-trabalhistas-clt/",
  "/cursos-in-company": "/in-company/",
  "/especialista": "/falar-com-especialista/",
  "/informa-es-do-evento-e-registro/curso-de-interpretacao-dos-requisitos-da-norma-iso-iec-20000-1-1":
    "/cursos/curso-de-interpretacao-dos-requisitos-da-norma-iso-iec-20000-1/",
  "/informa-es-do-evento-e-registro/curso-intensivo-e-pratico-de-esocial-para-orgaos-publicos-2024-01-24-08-30":
    "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/",
  "/informa-es-do-evento-e-registro/curso-esocial-1-3-na-pratica-validacao-envio-para-orgao-publico":
    "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/",
  "/informa-es-do-evento-e-registro/curso-pratico-de-atualizacao-em-esocial-novo-leiaute-agosto":
    "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/",
  "/informa-es-do-evento-e-registro/curso-pratico-de-atualizacao-do-esocial-novo-leiaute-1-3-para-orgaos-publico-2026-05-13-08-30":
    "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/",
  "/informa-es-do-evento-e-registro/curso-de-esocial-para-orgaos-publicos-pratico-2023-01-23-08-30":
    "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/",
  "/informa-es-do-evento-e-registro/curso-pratico-de-atualizacao-em-esocial-novo-leiaute-1-3-1-7":
    "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/",
  "/informa-es-do-evento-e-registro/curso-de-departamento-pessoal-para-administracao-publica-jan-26":
    "/cursos/curso-de-departamento-pessoal-completo-para-administracao-publica/",
  "/informa-es-do-evento-e-registro/curso-completo-de-departamento-pessoal-para-administracao-publica-2026-05-18-08-30":
    "/cursos/curso-de-departamento-pessoal-completo-para-administracao-publica/",
  "/informa-es-do-evento-e-registro/curso-de-departamento-pessoal-para-administracao-publica-2026-02-23-08-30":
    "/cursos/curso-de-departamento-pessoal-completo-para-administracao-publica/",
  "/informa-es-do-evento-e-registro/curso-de-assistente-em-departamento-pessoal-primeiro-passo":
    "/cursos/departamento-pessoal-do-zero/",
  "/informa-es-do-evento-e-registro/curso-pratico-de-atualizacao-do-esocial-novo-leiaute-1-3-para-orgaos-publico-2026-04-28-08-30":
    "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/",
  "/informa-es-do-evento-e-registro/curso-pratico-atualizacao-em-esocial-novo-leiaute-marco25":
    "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/",
  "/informa-es-do-evento-e-registro/curso-pratico-de-atualizacao-em-esocial-novo-leiaute-jan-26":
    "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/",
  "/informa-es-do-evento-e-registro/curso-de-esocial-pratico-para-orgaos-publicos":
    "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/",
  "/informa-es-do-evento-e-registro/curso-pratico-de-atualizacao-em-esocial-novo-leiaute-julho":
    "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/",
  "/informa-es-do-evento-e-registro/curso-pratico-de-atualizacao-em-esocial-novo-leiaute-novembro":
    "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/",
  "/informa-es-do-evento-e-registro/curso-pratico-de-atualizacao-em-esocial-novo-leiaute-outubro":
    "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/",
  "/informa-es-do-evento-e-registro/curso-de-esocial-pratico-para-orgaos-publicos-setembro":
    "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/",
  "/informa-es-do-evento-e-registro/curso-pratico-de-atualizacao-do-esocial-novo-leiaute-1-3-para-orgaos-publico-2026-06-22-08-30":
    "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/",
  "/informa-es-do-evento-e-registro/curso-de-departamento-pessoal-para-orgaos-publicos-celetista-2024-11-13-08-30":
    "/cursos/curso-de-departamento-pessoal-completo-para-administracao-publica/",
  "/informa-es-do-evento-e-registro/curso-de-departamento-pessoal-completo-2024-04-18-08-30":
    "/cursos/curso-de-departamento-pessoal-na-pratica-formacao-completa-em-rotinas-trabalhistas-clt/",
  "/informa-es-do-evento-e-registro/curso-pratico-atualizacao-esocial-novo-leiaute":
    "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/",
  "/informa-es-do-evento-e-registro/curso-de-departamento-pessoal-para-orgaos-publicos-celetista-2024-12-12-08-30":
    "/cursos/curso-de-departamento-pessoal-completo-para-administracao-publica/",
  "/informa-es-do-evento-e-registro/curso-pratico-de-atualizacao-em-esocial-novo-leiaute-dezembro":
    "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/",
  "/informa-es-do-evento-e-registro/curso-de-departamento-pessoal-para-orgaos-publicos-celetista-2024-08-15-08-30":
    "/cursos/curso-de-departamento-pessoal-completo-para-administracao-publica/",
  "/informa-es-do-evento-e-registro/curso-de-formacao-de-especialista-em-folha-de-pagamento-junho-2026":
    "/cursos/curso-de-formacao-de-especialista-em-folha-de-pagamento/",
  "/informa-es-do-evento-e-registro/curso-de-auditoria-em-folha-de-pagamento-outubro":
    "/cursos/curso-de-auditoria-da-folha-de-pagamento/",
  "/informa-es-do-evento-e-registro/curso-de-auditoria-na-folha-de-pagamento-jan-26":
    "/cursos/curso-de-auditoria-da-folha-de-pagamento/",
  "/informa-es-do-evento-e-registro/curso-de-auditoria-na-folha-de-pagamento-abril-26":
    "/cursos/curso-de-auditoria-da-folha-de-pagamento/",
  "/informa-es-do-evento-e-registro/como-elaborar-julgar-planilha-preco-acordo-in-05-2017-fev-26":
    "/cursos/curso-de-como-elaborar-e-julgar-planilha-de-preco-de-acordo-com-a-in-n-05-2017/",
  "/informa-es-do-evento-e-registro/curso-de-retencao-tributaria-na-fonte-ir-inss-iss-pis-confins-e-csll-e-info-na-efd-reinf-com-foco-em-orgaos-publicos":
    "/cursos/curso-de-retencao-tributaria-na-fonte-e-contribuicoes-sociais-com-a-reforma-tributaria/",
  "/informa-es-do-evento-e-registro/curso-de-retencao-tributaria-irrf-crfs-pis-cofins-inss-iss-2":
    "/cursos/curso-de-retencao-tributaria-na-fonte-e-contribuicoes-sociais-com-a-reforma-tributaria/",
};

export async function middleware(request: NextRequest) {
  const nonce = usesStrictPageCsp(request.nextUrl.pathname) ? btoa(crypto.randomUUID()) : undefined;
  const policy = buildContentSecurityPolicy(process.env.NODE_ENV, undefined, nonce);
  // Overwrite visitor CSP/nonce headers. Next attaches this fresh nonce to its
  // dynamically generated scripts in sensitive routes. Public static/ISR HTML
  // keeps the cache-compatible policy chosen by the site owner.
  request.headers.set("Content-Security-Policy", policy);
  request.headers.delete("x-nonce");
  if (nonce) request.headers.set("x-nonce", nonce);
  const host = request.headers.get("host")?.toLowerCase().split(":")[0];
  const { pathname } = request.nextUrl;
  const forwardedProtocol = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const protocol = forwardedProtocol ?? request.nextUrl.protocol.replace(":", "");
  const isCanonicalHost = host === CANONICAL_HOST || host === APEX_HOST;
  const legacyTarget = LEGACY_REDIRECTS[pathname];

  // Send every legacy variant straight to the canonical destination in one
  // permanent hop, retaining campaign/query attribution.
  if (legacyTarget) {
    const redirectUrl = new URL(legacyTarget, `https://${CANONICAL_HOST}`);
    redirectUrl.search = request.nextUrl.search;

    return applySecurityHeaders(NextResponse.redirect(redirectUrl, 301));
  }

  // Cloudflare should enforce HTTPS at the edge for every request, including
  // robots.txt and sitemap.xml. This application-level guard keeps the
  // canonical host invariant intact when traffic reaches the Worker directly
  // or when the edge rule is accidentally removed.
  if (isCanonicalHost && protocol !== "https") {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.protocol = "https";
    redirectUrl.host = CANONICAL_HOST;

    return applySecurityHeaders(NextResponse.redirect(redirectUrl, 308));
  }

  if (pathname === "/curso" || pathname === "/curso/") {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/cursos";
    redirectUrl.search = "";

    if (host === APEX_HOST) {
      redirectUrl.protocol = "https";
      redirectUrl.host = CANONICAL_HOST;
    }

    return applySecurityHeaders(NextResponse.redirect(redirectUrl, 301));
  }

  if (host === APEX_HOST) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.protocol = "https";
    redirectUrl.host = CANONICAL_HOST;

    return applySecurityHeaders(NextResponse.redirect(redirectUrl, 308));
  }

  // These machine-readable routes do not need a Supabase session refresh.
  // They still pass through the canonicalization guard above so HTTP variants
  // cannot expose duplicate sitemap/robots resources.
  if (pathname === "/robots.txt" || pathname === "/sitemap.xml") {
    return applySecurityHeaders(NextResponse.next({request: {headers: request.headers}}), {contentSecurityPolicy: policy});
  }

  if (!requiresSupabaseSession(pathname)) {
    return applySecurityHeaders(NextResponse.next({request: {headers: request.headers}}), {contentSecurityPolicy: policy});
  }

  return applySecurityHeaders(await updateSupabaseSession(request), {contentSecurityPolicy: policy});
}

export const config = {
  runtime: "experimental-edge",
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"]
};
