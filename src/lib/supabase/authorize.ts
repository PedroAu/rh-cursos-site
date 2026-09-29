import type { SupabaseClient } from "@supabase/supabase-js";

import { type DashboardRole, normalizeDashboardRole } from "@/lib/auth";

/**
 * Autorização administrativa resolvida no servidor (REC-203 — implementa D1 do ADR-016).
 *
 * D1 exige que o papel (`role`) seja resolvido a partir da FONTE, no servidor, a
 * cada operação protegida — e NUNCA lido de um payload assinado no momento do
 * login (como faz o HMAC de `src/lib/auth.ts`). É essa consulta fresca que torna
 * um rebaixamento/bloqueio de papel efetivo já na requisição SEGUINTE.
 *
 * A fonte reutilizada aqui é a MESMA já usada por `signInSSR`/`readSSRSession`
 * (REC-202): `app_metadata.role` lido via `client.auth.getUser()` sobre o cliente
 * da sessão SSR do Supabase. Nenhuma fonte nova de papel é introduzida (Article IV
 * — No Invention).
 *
 * Desde o cutover REC-204, este guard protege as rotas administrativas e BFFs
 * que usam a sessão SSR. Por isso, papel e garantia MFA são resolvidos de forma
 * fresca em cada operação protegida.
 */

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
export async function resolveServerRole(client: SupabaseClient): Promise<DashboardRole | null> {
  const { data, error } = await client.auth.getUser();
  if (error || !data?.user) {
    return null;
  }
  return normalizeDashboardRole(data.user.app_metadata?.role);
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
  | { authorized: false; reason: "insufficient_role"; role: DashboardRole }
  | { authorized: false; reason: "mfa_required"; role: "admin" };

/**
 * Valida o nível de garantia apenas para operações administrativas. A API do
 * Supabase informa `nextLevel=aal2` quando a conta possui fator verificado;
 * nesse caso uma sessão ainda em AAL1 deve fazer step-up antes de prosseguir.
 * Respostas ausentes, inválidas e erros falham fechado.
 */
async function hasRequiredAdminAssurance(client: SupabaseClient): Promise<boolean> {
  try {
    const { data, error } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
    if (error || !data) {
      return false;
    }

    const { currentLevel, nextLevel } = data;
    return (
      (currentLevel === "aal1" && nextLevel === "aal1") ||
      (currentLevel === "aal2" && nextLevel === "aal2")
    );
  } catch {
    return false;
  }
}

/**
 * Dado o cliente da sessão SSR e um papel mínimo exigido, resolve o papel na
 * FONTE (via `resolveServerRole`, sempre fresco) e decide autorizado/negado.
 *
 * Contrato (fail-closed):
 * - Sem sessão/usuário → `{ authorized: false, reason: "unauthenticated" }`.
 * - Papel abaixo do mínimo → `{ authorized: false, reason: "insufficient_role" }`.
 * - Operação admin sem garantia compatível → `{ authorized: false, reason: "mfa_required" }`.
 * - Papel suficiente → `{ authorized: true, role }`.
 *
 * Como a resolução é fresca a cada chamada, um rebaixamento entre duas
 * requisições BLOQUEIA a requisição seguinte (entrega mensurável de REC-203).
 */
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
  if (minimumRole === "admin" && !(await hasRequiredAdminAssurance(client))) {
    return { authorized: false, reason: "mfa_required", role: "admin" };
  }
  return { authorized: true, role };
}
