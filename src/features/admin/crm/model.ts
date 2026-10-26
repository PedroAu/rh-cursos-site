import type { CrmActivity, CrmDeal } from "@/features/admin/crm/types";

export const STAGES = ["qualification", "proposal", "negotiation", "won", "lost"] as const;
export const STAGE_LABELS = { qualification: "Qualificação", proposal: "Proposta", negotiation: "Negociação", won: "Ganha", lost: "Perdida" };
export const PIPELINE_LABELS = { course: "Cursos", in_company: "In company", consulting: "Consultoria" };
export const ACTIVITY_LABELS = { call: "Ligação", email: "E-mail", meeting: "Reunião", task: "Tarefa", note: "Nota" };
export const HEALTH_LABELS = { overdue: "Prazo vencido", stale: "Sem interação recente", no_activity: "Sem próxima atividade", healthy: "Em dia", closed: "Encerrada" };
export type HealthKey = keyof typeof HEALTH_LABELS;
export type CrmFilters = { search: string; pipeline: string; owner: string; health: string; outcome: string };
export const DEFAULT_FILTERS: CrmFilters = { search: "", pipeline: "all", owner: "all", health: "all", outcome: "all" };

export function formatMoney(cents: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);
}
export function formatDate(value: string | null, time = false) {
  if (!value) return "Não definida";
  const date = new Date(value.length === 10 ? `${value}T12:00:00-03:00` : value);
  if (!Number.isFinite(date.getTime())) return "Data inválida";
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", ...(time ? { timeStyle: "short" as const } : {}) }).format(date);
}
export function parseAmountCents(value: string): number | null {
  const normalized = value.trim().replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  const [whole, fraction = ""] = normalized.split(".");
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return Number.isSafeInteger(cents) && cents <= 999999999999 ? cents : null;
}
export function isOpen(deal: CrmDeal) { return deal.stage !== "won" && deal.stage !== "lost"; }
export function nextActivity(dealId: string, activities: CrmActivity[]) {
  return activities.filter((a) => a.deal_id === dealId && !a.completed_at && a.kind !== "note")
    .sort((a, b) => (a.due_at ?? "9999").localeCompare(b.due_at ?? "9999"))[0];
}
export function dealHealth(deal: CrmDeal, activities: CrmActivity[], now = Date.now(), staleDays = 7): { key: HealthKey; label: string; days: number } {
  const associated = activities.filter((a) => a.deal_id === deal.id);
  const lastTouch = Math.max(Date.parse(deal.updated_at), ...associated.filter((a) => a.completed_at || a.kind === "note").map((a) => Date.parse(a.completed_at ?? a.created_at)));
  const days = Math.max(0, Math.floor((now - lastTouch) / 86400000));
  let key: HealthKey = "healthy";
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  if (!isOpen(deal)) key = "closed";
  else if ((deal.expected_close && deal.expected_close < today) || associated.some((a) => a.kind !== "note" && !a.completed_at && a.due_at && Date.parse(a.due_at) < now)) key = "overdue";
  else if (days >= staleDays) key = "stale";
  else if (!nextActivity(deal.id, associated)) key = "no_activity";
  return { key, label: HEALTH_LABELS[key], days };
}
function normalize(value: string) { return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
export function filterDeals(deals: CrmDeal[], leads: { id: string; name: string; email: string; organization?: string }[], activities: CrmActivity[], filters: CrmFilters, now = Date.now(), staleDays = 7) {
  const contacts = new Map(leads.map((l) => [l.id, l]));
  const search = normalize(filters.search.trim());
  return deals.filter((d) => {
    const lead = contacts.get(d.lead_id);
    return (!search || normalize(`${d.title} ${lead?.name ?? ""} ${lead?.email ?? ""} ${lead?.organization ?? ""}`).includes(search))
      && (filters.pipeline === "all" || d.pipeline === filters.pipeline)
      && (filters.owner === "all" || (filters.owner === "unassigned" ? !d.owner_id : d.owner_id === filters.owner))
      && (filters.health === "all" || dealHealth(d, activities, now, staleDays).key === filters.health)
      && (filters.outcome === "all" || (filters.outcome === "open" ? isOpen(d) : d.stage === filters.outcome));
  });
}
export function buildCrmMetrics(deals: CrmDeal[], activities: CrmActivity[], now = Date.now(), staleDays = 7) {
  const open = deals.filter(isOpen);
  const won = deals.filter((d) => d.stage === "won");
  const lost = deals.filter((d) => d.stage === "lost");
  const ids = new Set(deals.map((d) => d.id));
  return {
    openCount: open.length,
    openAmount: open.reduce((sum, d) => sum + d.amount_cents, 0),
    weightedAmount: Math.round(open.reduce((sum, d) => sum + d.amount_cents * d.probability / 100, 0)),
    wonAmount: won.reduce((sum, d) => sum + d.amount_cents, 0),
    winRate: won.length + lost.length ? Math.round(won.length / (won.length + lost.length) * 100) : null,
    overdueActivities: activities.filter((a) => ids.has(a.deal_id) && a.kind !== "note" && !a.completed_at && a.due_at && Date.parse(a.due_at) < now).length,
    atRisk: open.filter((d) => dealHealth(d, activities, now, staleDays).key !== "healthy").length,
    unscheduled: open.filter((d) => !nextActivity(d.id, activities)).length,
  };
}

