import { createServerClient } from "@supabase/ssr";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { buildSsrCookieOptions } from "@/lib/supabase/session";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseMiddlewareConfigured = Boolean(supabaseUrl && supabaseKey);

const SESSION_REFRESH_PREFIXES = [
  "/admin",
  "/aluno",
  "/instrutor",
  "/login",
  "/recuperar-senha",
  "/auth",
  "/api",
] as const;

/**
 * Public marketing and discovery pages do not need a session refresh at the
 * edge. Keep refreshes for authenticated surfaces and API/auth endpoints.
 */
export function requiresSupabaseSession(pathname: string) {
  return SESSION_REFRESH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * Atualiza a sessão Supabase no limite SSR e propaga os cookies renovados para
 * a resposta. O middleware não decide autorização: apenas mantém o refresh
 * token fora do JavaScript e deixa os guards server-side resolverem o papel.
 */
export async function updateSupabaseSession(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });

  if (!isSupabaseMiddlewareConfigured) return response;

  try {
    const canonicalCookieOptions = buildSsrCookieOptions();
    const supabase = createServerClient(supabaseUrl!, supabaseKey!, {
      cookieOptions: canonicalCookieOptions,
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, {
              ...options,
              ...canonicalCookieOptions,
            });
          }
        },
      },
    });

    await supabase.auth.getUser();
  } catch {
    return response;
  }
  return response;
}
