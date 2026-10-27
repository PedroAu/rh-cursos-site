import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { CreateCrmActivityInput, CreateCrmDealInput, UpdateCrmDealInput } from "@/features/admin/crm/schemas";
import type { CrmActivity, CrmDeal, CrmEventsResponse, CrmEvent, CrmOwner, CrmWorkspaceResponse } from "@/features/admin/crm/types";

const DEAL_COLUMNS = "id,lead_id,title,pipeline,stage,amount_cents,probability,owner_id,expected_close,lost_reason,version,created_at,updated_at";
const ACTIVITY_COLUMNS = "id,deal_id,kind,title,notes,due_at,completed_at,created_at,created_by";
const EVENT_COLUMNS = "id,deal_id,event_type,actor_id,occurred_at,changes";
export class CrmServiceError extends Error {
  constructor(public readonly status: number, message: string) { super(message); }
}
type DbError = { code?: string; message?: string };
export function crmDatabaseError(error: DbError): CrmServiceError {
  if (["42P01", "42883", "PGRST202", "PGRST205"].includes(error.code ?? "")) {
    return new CrmServiceError(503, "CRM indisponível: a configuração ou migração do banco ainda está pendente.");
  }
  if (["PT409", "40001"].includes(error.code ?? "")) return new CrmServiceError(409, "A oportunidade foi alterada por outra pessoa. Atualize os dados antes de salvar novamente.");
  if (error.code === "23505") return new CrmServiceError(409, "Este identificador já foi usado com outros dados.");
  if (error.code === "P0002") return new CrmServiceError(404, "Registro do CRM não encontrado.");
  if (error.code === "42501") return new CrmServiceError(403, "Acesso não autorizado.");
  if (["23503", "23514", "23502", "22023", "22P02", "22007", "22008", "22003", "22001"].includes(error.code ?? "")) {
    return new CrmServiceError(400, "Dados inválidos: confira o contato, responsável, etapa e motivo da perda.");
  }
  return new CrmServiceError(500, "Erro ao acessar o CRM. Tente novamente.");
}

/** These new tables/RPCs are not yet in the generated legacy database.types.
 * Cast only the selected projections; the SSR client still uses the caller JWT and RLS. */
export async function listCrmWorkspace(client: SupabaseClient, page: { offset: number; limit: number }): Promise<CrmWorkspaceResponse> {
  const dealsResult = await client.from("crm_deals").select(DEAL_COLUMNS, { count: "exact" })
    .order("updated_at", { ascending: false }).order("id", { ascending: false })
    .range(page.offset, page.offset + page.limit - 1);
  if (dealsResult.error) throw crmDatabaseError(dealsResult.error);
  const deals = (dealsResult.data ?? []) as unknown as CrmDeal[];
  const [activitiesResult, ownersResult] = await Promise.all([
    deals.length ? client.from("crm_activities").select(ACTIVITY_COLUMNS, { count: "exact" })
      .in("deal_id", deals.map((deal) => deal.id)).order("created_at", { ascending: false })
      .order("id", { ascending: false }).limit(1000) : Promise.resolve({ data: [], error: null, count: 0 }),
    client.rpc("crm_list_owners", undefined, { count: "exact" }).select("id,name,email").order("name").order("id").limit(200),
  ]);
  if (activitiesResult.error) throw crmDatabaseError(activitiesResult.error);
  if (ownersResult.error) throw crmDatabaseError(ownersResult.error);
  const activities = (activitiesResult.data ?? []) as unknown as CrmActivity[];
  const owners = (ownersResult.data ?? []) as unknown as CrmOwner[];
  const counts = { deals: dealsResult.count ?? deals.length, activities: activitiesResult.count ?? activities.length, owners: ownersResult.count ?? owners.length };
  return { ok: true, data: { deals, activities, owners }, counts,
    pagination: { ...page, has_more: page.offset + deals.length < counts.deals },
    truncated: { activities: counts.activities > activities.length, owners: counts.owners > owners.length } };
}
export async function listCrmEvents(client: SupabaseClient, dealId: string, page: { offset: number; limit: number }): Promise<CrmEventsResponse> {
  const deal = await client.from("crm_deals").select("id").eq("id", dealId).maybeSingle();
  if (deal.error) throw crmDatabaseError(deal.error);
  if (!deal.data) throw new CrmServiceError(404, "Oportunidade não encontrada.");
  const result = await client.from("crm_deal_events").select(EVENT_COLUMNS, { count: "exact" }).eq("deal_id", dealId)
    .order("occurred_at", { ascending: false }).order("id", { ascending: false }).range(page.offset, page.offset + page.limit - 1);
  if (result.error) throw crmDatabaseError(result.error);
  const events = (result.data ?? []) as unknown as CrmEvent[];
  const count = result.count ?? events.length;
  return { ok: true, data: { events }, count, pagination: { ...page, has_more: page.offset + events.length < count } };
}
export async function createCrmDeal(client: SupabaseClient, input: CreateCrmDealInput): Promise<CrmDeal> {
  const { id = crypto.randomUUID(), ...payload } = input;
  const result = await client.rpc("crm_create_deal", { p_id: id, p_payload: payload });
  if (result.error) throw crmDatabaseError(result.error);
  if (!result.data) throw new CrmServiceError(500, "O banco não confirmou a criação da oportunidade.");
  return result.data as CrmDeal;
}
export async function updateCrmDeal(client: SupabaseClient, id: string, input: UpdateCrmDealInput): Promise<CrmDeal> {
  const { version, ...patch } = input;
  const result = await client.rpc("crm_update_deal", { p_id: id, p_version: version, p_patch: patch });
  if (result.error) throw crmDatabaseError(result.error);
  if (!result.data) throw new CrmServiceError(500, "O banco não confirmou a alteração da oportunidade.");
  return result.data as CrmDeal;
}
export async function createCrmActivity(client: SupabaseClient, input: CreateCrmActivityInput): Promise<CrmActivity> {
  const { id = crypto.randomUUID(), ...payload } = input;
  const result = await client.rpc("crm_create_activity", { p_id: id, p_payload: payload });
  if (result.error) throw crmDatabaseError(result.error);
  if (!result.data) throw new CrmServiceError(500, "O banco não confirmou o registro da atividade.");
  return result.data as CrmActivity;
}
export async function completeCrmActivity(client: SupabaseClient, id: string, completed: boolean): Promise<CrmActivity> {
  const result = await client.rpc("crm_complete_activity", { p_id: id, p_completed: completed });
  if (result.error) throw crmDatabaseError(result.error);
  if (!result.data) throw new CrmServiceError(500, "O banco não confirmou a alteração da atividade.");
  return result.data as CrmActivity;
}

