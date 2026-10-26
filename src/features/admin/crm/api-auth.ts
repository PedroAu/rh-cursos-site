import "server-only";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { z } from "zod";
import { isLockdownActive, LOCKDOWN_RESPONSE_BODY } from "@/lib/lockdown";
import { createSupabaseSSRClient, isSupabaseSsrConfigured } from "@/lib/supabase/session";
import { readSessionAssurance } from "@/lib/supabase/mfa-assurance";
import { applyNoStore } from "@/lib/security-headers";
import { logger } from "@/lib/logger";
import { CrmServiceError } from "@/features/admin/crm/server";
import { crmPaginationSchema } from "@/features/admin/crm/schemas";

export type CrmApiGuard = { ok: true; client: SupabaseClient; userId: string } | { ok: false; response: NextResponse };
const failure = (status: number, error: string) => NextResponse.json({ ok: false, error }, { status });
function trustedCrmOrigin(request: Request): string | null {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (!configured) return new URL(request.url).origin;
  try {
    const url = new URL(configured);
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.pathname !== "/" ||
      url.search ||
      url.hash
    ) return null;
    return url.origin;
  } catch {
    return null;
  }
}
/** Use the caller's validated SSR JWT. Neither reads nor writes use service_role. */
export async function requireCrmAdminApi(): Promise<CrmApiGuard> {
  if (isLockdownActive()) return { ok: false, response: NextResponse.json(LOCKDOWN_RESPONSE_BODY, { status: 503 }) };
  if (!isSupabaseSsrConfigured) return { ok: false, response: failure(503, "CRM indisponível: configure a conexão com o banco.") };
  const store = await cookies();
  const client = createSupabaseSSRClient({
    getAll: () => store.getAll().map(({ name, value }) => ({ name, value })),
    setAll: (values) => { for (const { name, value, options } of values) store.set(name, value, options); },
  });
  if (!client) return { ok: false, response: failure(503, "CRM indisponível: configure a conexão com o banco.") };
  const { data, error } = await client.auth.getUser();
  if (error || !data?.user) return { ok: false, response: failure(401, "Sessão inválida ou expirada.") };
  if (data.user.app_metadata?.role !== "admin") return { ok: false, response: failure(403, "Acesso não autorizado.") };
  if (!(await readSessionAssurance(client))) return { ok: false, response: failure(403, "Verificação MFA obrigatória ou indisponível.") };
  // RLS is based on the actual profile. Recheck it so a profile demotion is immediate.
  const profile = await client.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  if (profile.error) return { ok: false, response: failure(503, "CRM indisponível: não foi possível verificar seu acesso.") };
  if (profile.data?.role !== "admin") return { ok: false, response: failure(403, "Acesso não autorizado.") };
  return { ok: true, client, userId: data.user.id };
}
export function assertCrmSameOrigin(request: Request): void {
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  if (
    !origin ||
    origin !== trustedCrmOrigin(request) ||
    ![null, "none", "same-origin"].includes(fetchSite)
  ) {
    throw new CrmServiceError(403, "Origem da requisição não autorizada.");
  }
}
export async function parseCrmJson<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new CrmServiceError(400, "Envie os dados em JSON.");
  }
  const maxBytes = 16_384;
  if (Number(request.headers.get("content-length") ?? 0) > maxBytes) throw new CrmServiceError(400, "Dados excedem o limite permitido.");
  const reader = request.body?.getReader();
  if (!reader) throw new CrmServiceError(400, "Dados ausentes.");
  const decoder = new TextDecoder();
  let bytes = 0;
  let body = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > maxBytes) { await reader.cancel(); throw new CrmServiceError(400, "Dados excedem o limite permitido."); }
    body += decoder.decode(value, { stream: true });
  }
  body += decoder.decode();
  let parsed: unknown;
  try { parsed = JSON.parse(body); } catch { throw new CrmServiceError(400, "JSON inválido."); }
  const result = schema.safeParse(parsed);
  if (!result.success) throw new CrmServiceError(400, result.error.issues[0]?.message ?? "Dados inválidos.");
  return result.data;
}
export function parseCrmPagination(request: Request): { offset: number; limit: number } {
  const result = crmPaginationSchema.safeParse(Object.fromEntries(new URL(request.url).searchParams.entries()));
  if (!result.success) throw new CrmServiceError(400, "Paginação inválida: limite de 1 a 200 registros e deslocamento não negativo.");
  return result.data;
}
export async function runCrmApi(request: Request, operation: (client: SupabaseClient) => Promise<NextResponse>): Promise<NextResponse> {
  try {
    const guard = await requireCrmAdminApi();
    if (!guard.ok) return applyNoStore(guard.response);
    if (request.method !== "GET") assertCrmSameOrigin(request);
    return applyNoStore(await operation(guard.client));
  } catch (error) {
    if (error instanceof CrmServiceError) return applyNoStore(failure(error.status, error.message));
    // Do not log DB messages or bodies: they may contain contact details.
    logger.error("admin.crm.request failed", { method: request.method });
    return applyNoStore(failure(503, "CRM temporariamente indisponível. Tente novamente."));
  }
}

