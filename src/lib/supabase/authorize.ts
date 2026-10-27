import type { SupabaseClient } from "@supabase/supabase-js";

import { type DashboardRole, normalizeDashboardRole } from "@/lib/auth";
import { readSessionAssurance } from "@/lib/supabase/mfa-assurance";

/** Server authorization uses fresh Auth identity, current factors and JWT assurance. */

/**
 * Hierarquia de papéis para comparação de "papel mínimo exigido".
 * `admin` > `instructor` > `student`. Espelha os valores de
 * `DashboardRole` (coluna `profiles.role`).
 */
const ROLE_RANK: Record<DashboardRole, number> = {
  student: 1,
  instructor: 2,
  admin: 3
};

/**
 * Resolve o papel atual do usuário consultando a FONTE no servidor a cada
 * chamada. Faz uma leitura FRESCA de `client.auth.getUser()` (que valida a
 * sessão SSR e devolve o `app_metadata` corrente) — não há cache nem payload
 * assinado. Duas chamadas consecutivas refletem o estado atual da fonte: se o
 * papel foi rebaixado entre elas, a segunda chamada retorna o papel novo.
 *
 * @returns o papel corrente, ou `null` se não há sessão/usuário autenticado ou
 * se o `app_metadata.role` não é um papel válido.
 */
/** Reconcile admin Auth metadata with the current profile before bypassing RLS. */
export async function resolveUserServerRole(
  client: SupabaseClient,
  user: { id: string; app_metadata?: Record<string, unknown> }
): Promise<DashboardRole | null> {
  const role = normalizeDashboardRole(user.app_metadata?.role);
  if (role !== "admin") return role;
  if (!user.id) return null;
  try {
    const { data, error } = await client.from("profiles").select("role").eq("id", user.id).maybeSingle();
    return !error && data?.role === "admin" ? role : null;
  } catch { return null; }
}

export async function resolveServerRole(client: SupabaseClient): Promise<DashboardRole | null> {
  const { data, error } = await client.auth.getUser();
  if (error || !data?.user) return null;
  return resolveUserServerRole(client, data.user);
}

/**
 * Verifica se `actual` satisfaz o `minimum` exigido segundo a hierarquia de
 * papéis. Ausência de papel (`null`) nunca satisfaz (fail-closed).
 */
export function roleSatisfies(actual: DashboardRole | null, minimum: DashboardRole): boolean {
  if (!actual) {
    return false;
  }
  return ROLE_RANK[actual] >= ROLE_RANK[minimum];
}

export type ServerAuthorization =
  | { authorized: true; role: DashboardRole }
  | { authorized: false; reason: "unauthenticated"; role: null }
  | { authorized: false; reason: "insufficient_role" | "insufficient_assurance"; role: DashboardRole };

/** Resolve the role from Auth, then enforce the same MFA policy as the SQL guards. */
export async function requireServerRole(
  client: SupabaseClient,
  minimumRole: DashboardRole
): Promise<ServerAuthorization> {
  const role = await resolveServerRole(client);
  if (!role) {
    return { authorized: false, reason: "unauthenticated", role: null };
  }
  if (!roleSatisfies(role, minimumRole)) {
    return { authorized: false, reason: "insufficient_role", role };
  }
  if (!(await readSessionAssurance(client))) {
    return { authorized: false, reason: "insufficient_assurance", role };
  }
  return { authorized: true, role };
}
