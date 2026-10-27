import { createServerClient, type CookieOptions } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

import { type DashboardRole, normalizeDashboardRole } from "@/lib/auth";
import { resolveUserServerRole } from "@/lib/supabase/authorize";
import { buildSsrCookieOptions } from "@/lib/supabase/cookie-options";
import { readSessionAssurance, readVerifiedMfaFactors, type AuthenticatorAssuranceLevel } from "@/lib/supabase/mfa-assurance";
export { buildSsrCookieOptions } from "@/lib/supabase/cookie-options";
export type { AuthenticatorAssuranceLevel } from "@/lib/supabase/mfa-assurance";

/** Supabase Auth SSR: HttpOnly cookies and fresh MFA assurance on protected reads. */

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseSsrConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export type SsrCookie = { name: string; value: string; options?: CookieOptions };

/**
 * Adaptador de cookies desacoplado do framework, para que a lógica de sessão
 * SSR seja testável sem depender de `next/headers`. A rota fornece a
 * implementação concreta ligada ao `cookies()` do Next.
 */
export type SsrCookieAdapter = {
  requestUrl?: string;
  getAll: () => { name: string; value: string }[];
  setAll: (cookies: SsrCookie[]) => void;
};

/**
 * Cria o cliente SSR do Supabase (chave anon/publishable, nunca service_role)
 * ligado ao armazenamento de cookies fornecido. O `@supabase/ssr` grava e lê a
 * sessão exclusivamente pelos cookies via `getAll`/`setAll`.
 */
export function createSupabaseSSRClient(cookies: SsrCookieAdapter): SupabaseClient | null {
  if (!isSupabaseSsrConfigured) {
    return null;
  }

  return createServerClient(supabaseUrl!, supabaseAnonKey!, {
    cookieOptions: buildSsrCookieOptions(cookies.requestUrl),
    cookies: {
      getAll: () => cookies.getAll(),
      setAll: (toSet) => cookies.setAll(toSet.map((cookie) => ({ ...cookie, options: { ...cookie.options, ...buildSsrCookieOptions(cookies.requestUrl) } })))
    }
  });
}

export type SsrLoginResult =
  | { status: "unconfigured" }
  | { status: "invalid_credentials" }
  | { status: "unauthorized" }
  | { status: "mfa_required"; factorId: string }
  | { status: "mfa_failed" }
  | {
      status: "authenticated";
      aal: AuthenticatorAssuranceLevel;
      role: DashboardRole;
      email: string;
      name: string;
    };

function resolveName(user: { email?: string | null; user_metadata?: Record<string, unknown> | null }, fallbackEmail: string): string {
  const metaName = user.user_metadata?.name;
  if (typeof metaName === "string" && metaName.trim()) {
    return metaName;
  }
  const email = user.email ?? fallbackEmail;
  return email.split("@")[0];
}

/**
 * Login via sessão SSR do Supabase com AAL2 fail-closed (D3).
 *
 * Contrato:
 * - Conta SEM fator MFA verificado → sessão emitida em AAL1.
 * - Conta COM fator MFA e SEM `mfaCode` → `mfa_required`; a sessão AAL1 recém
 *   criada é encerrada (`signOut`) para NÃO deixar uma sessão administrativa
 *   aberta só com senha (fail-closed).
 * - Conta COM fator MFA e com `mfaCode` válido → challenge + verify; só emite
 *   sessão se `getAuthenticatorAssuranceLevel().currentLevel === "aal2"`.
 * - Falha do challenge/verify → `mfa_failed` e a sessão é encerrada (fail-closed).
 *
 * A verificação é feita sobre o `client` fornecido (injetável em testes). Em
 * produção, o `client` é o SSR client — logo, encerrar a sessão limpa os
 * cookies httpOnly, garantindo que nenhum caminho deixe senha sozinha (AAL1)
 * abrir sessão admin quando há MFA ativo.
 */
export async function signInSSR(
  client: SupabaseClient,
  params: { email: string; password: string; role?: DashboardRole | null; mfaCode?: string }
): Promise<SsrLoginResult> {
  const { data, error } = await client.auth.signInWithPassword({
    email: params.email,
    password: params.password
  });

  if (error || !data?.user) {
    return { status: "invalid_credentials" };
  }

  const role = normalizeDashboardRole(data.user.app_metadata?.role);
  if (!role || (params.role && params.role !== role)) {
    // Sem papel autorizado: não deixa a sessão de senha aberta.
    await client.auth.signOut();
    return { status: "unauthorized" };
  }

  const email = data.user.email ?? params.email;
  const name = resolveName(data.user, params.email);

  const factors = await readVerifiedMfaFactors(client);
  if (!factors) {
    await client.auth.signOut();
    return { status: "mfa_failed" };
  }
  if (factors.length === 0) {
    // Sem MFA ativo: AAL1 é o nível máximo alcançável para esta conta.
    return { status: "authenticated", aal: "aal1", role, email, name };
  }

  const factor = factors.find((candidate) => candidate.factor_type === "totp");
  if (!factor) {
    // Unsupported factors must not downgrade a verified MFA account to AAL1.
    await client.auth.signOut();
    return { status: "mfa_failed" };
  }

  // Há fator MFA ativo: AAL2 é obrigatório (D3, fail-closed).
  if (!params.mfaCode) {
    await client.auth.signOut();
    return { status: "mfa_required", factorId: factor.id };
  }

  const challenge = await client.auth.mfa.challenge({ factorId: factor.id });
  if (challenge.error || !challenge.data?.id) {
    await client.auth.signOut();
    return { status: "mfa_failed" };
  }

  const verify = await client.auth.mfa.verify({
    factorId: factor.id,
    challengeId: challenge.data.id,
    code: params.mfaCode
  });
  if (verify.error) {
    await client.auth.signOut();
    return { status: "mfa_failed" };
  }

  const aal = await client.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal.error || aal.data?.currentLevel !== "aal2") {
    await client.auth.signOut();
    return { status: "mfa_failed" };
  }

  return { status: "authenticated", aal: "aal2", role, email, name };
}

export type SsrSessionRead =
  | { status: "none" }
  | {
      status: "active";
      aal: AuthenticatorAssuranceLevel;
      role: DashboardRole | null;
      email: string;
      name: string;
    };

/** Validate identity and require AAL2 whenever Auth currently has verified MFA factors. */
export async function readSSRSession(client: SupabaseClient): Promise<SsrSessionRead> {
  const { data, error } = await client.auth.getUser();
  if (error || !data?.user) {
    return { status: "none" };
  }

  const role = await resolveUserServerRole(client, data.user);
  if (!role) return { status: "none" };
  const email = data.user.email ?? "";
  const name = resolveName(data.user, email);

  const aal = await readSessionAssurance(client);
  if (!aal) return { status: "none" };

  return { status: "active", aal, role, email, name };
}

/** Encerra a sessão SSR, limpando os cookies httpOnly do Supabase. */
export async function signOutSSR(client: SupabaseClient): Promise<boolean> {
  try {
    const { error } = await client.auth.signOut({ scope: "global" });
    return !error;
  } catch {
    return false;
  }
}
