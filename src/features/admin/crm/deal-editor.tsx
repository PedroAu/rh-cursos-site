"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LeadTimeline } from "@/features/admin/leads/timeline/lead-timeline";
import { crmRequest, CrmRequestError } from "@/features/admin/crm/client";
import { ACTIVITY_LABELS, formatDate, parseAmountCents, PIPELINE_LABELS, STAGES, STAGE_LABELS } from "@/features/admin/crm/model";
import type { CrmActivity, CrmDeal, CrmEvent, CrmOwner } from "@/features/admin/crm/types";
import type { Lead } from "@/types";

export const selectClass = "h-11 w-full min-w-0 rounded-tk-input border border-tk-line bg-tk-surface px-3 text-sm text-tk-ink focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tk-focus";
const fieldClass = "grid min-w-0 gap-2 text-sm font-semibold text-tk-ink";
const EVENT_LABELS: Record<CrmEvent["event_type"], string> = { deal_created: "Oportunidade criada", deal_updated: "Oportunidade atualizada", stage_changed: "Etapa alterada", activity_created: "Atividade registrada", activity_completed: "Atividade concluída", activity_reopened: "Atividade reaberta" };
const CHANGE_LABELS: Record<string, string> = { title: "Nome", pipeline: "Frente", stage: "Etapa", amount_cents: "Valor (centavos)", probability: "Probabilidade (%)", owner_id: "Responsável", expected_close: "Fechamento previsto", lost_reason: "Motivo da perda" };
function historyChanges(event: CrmEvent, owners: CrmOwner[]) {
  const activity = event.changes.activity;
  if (activity && typeof activity === "object" && !Array.isArray(activity)) {
    const value = activity as Record<string, unknown>;
    return [typeof value.title === "string" ? value.title : "Atividade registrada", ...(typeof value.due_at === "string" ? [`Prazo: ${formatDate(value.due_at, true)}`] : [])];
  }
  const before = event.changes.before;
  const after = event.changes.after;
  if (!after || typeof after !== "object" || Array.isArray(after)) return [];
  const previous = before && typeof before === "object" && !Array.isArray(before) ? before as Record<string, unknown> : {};
  const current = after as Record<string, unknown>;
  const display = (key: string, value: unknown) => {
    if (value == null) return "Não definido";
    if (key === "stage" && typeof value === "string" && value in STAGE_LABELS) return STAGE_LABELS[value as CrmDeal["stage"]];
    if (key === "pipeline" && typeof value === "string" && value in PIPELINE_LABELS) return PIPELINE_LABELS[value as CrmDeal["pipeline"]];
    if (key === "owner_id") return owners.find((o) => o.id === value)?.name || "Administrador associado";
    if (key === "expected_close" && typeof value === "string") return formatDate(value);
    if (key === "amount_cents" && typeof value === "number") return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value / 100);
    return String(value);
  };
  return Object.keys(CHANGE_LABELS).filter((key) => key in current && previous[key] !== current[key])
    .map((key) => `${key === "amount_cents" ? "Valor" : CHANGE_LABELS[key]}: ${before ? `${display(key, previous[key])} → ` : ""}${display(key, current[key])}`);
}

export function DealEditor({ deal, leadId, leads, owners, activities, onClose, onSaved, onActivityChange, triggerRef }: {
  deal: CrmDeal | null; leadId?: string; leads: Lead[]; owners: CrmOwner[]; activities: CrmActivity[];
  onClose: () => void; onSaved: (deal: CrmDeal) => void; onActivityChange: (activity: CrmActivity) => void;
  triggerRef: React.RefObject<HTMLElement | null>;
}) {
  const [form, setForm] = useState({ title: deal?.title ?? "", lead_id: deal?.lead_id ?? leadId ?? "", pipeline: deal?.pipeline ?? "course", stage: deal?.stage ?? "qualification", amount: deal ? (deal.amount_cents / 100).toFixed(2) : "", probability: deal ? String(deal.probability) : "", owner_id: deal?.owner_id ?? "", expected_close: deal?.expected_close ?? "", lost_reason: deal?.lost_reason ?? "" });
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [activityForm, setActivityForm] = useState({ kind: "task", title: "", notes: "", due_at: "" });
  const [activityError, setActivityError] = useState("");
  const [activitySaving, setActivitySaving] = useState(false);
  const [events, setEvents] = useState<CrmEvent[]>([]);
  const [historyStatus, setHistoryStatus] = useState("loading");
  const [historyMore, setHistoryMore] = useState(false);
  const [historyRevision, setHistoryRevision] = useState(0);
  const id = useRef(crypto.randomUUID());
  const activityId = useRef(crypto.randomUUID());
  const lead = leads.find((l) => l.id === form.lead_id);
  function change(key: keyof typeof form, value: string) {
    setDirty(true);
    setForm((f) => ({ ...f, [key]: value, ...(key === "stage" ? value === "won" ? { probability: "100", lost_reason: "" } : value === "lost" ? { probability: "0" } : { lost_reason: "" } : {}) }));
  }
  function close() {
    if (saving || activitySaving) return;
    if ((dirty || activityForm.title || activityForm.notes || activityForm.due_at) && !window.confirm("Há alterações não salvas. Descartar e fechar?")) return;
    onClose();
  }
  useEffect(() => {
    if (!deal) return;
    setHistoryStatus("loading");
    const controller = new AbortController();
    crmRequest<{ data: { events: CrmEvent[] }; pagination?: { has_more: boolean } }>(`/deals/${deal.id}?limit=200`, { signal: controller.signal })
      .then((response) => { setEvents(response.data.events); setHistoryMore(Boolean(response.pagination?.has_more)); setHistoryStatus("ready"); })
      .catch((err) => { if (err.name !== "AbortError") setHistoryStatus("error"); });
    return () => controller.abort();
  }, [deal, historyRevision]);
  async function save(event: FormEvent) {
    event.preventDefault();
    const amount = parseAmountCents(form.amount);
    const probability = Number(form.probability);
    if (amount === null || !form.probability.trim() || !Number.isInteger(probability) || probability < 0 || probability > 100) {
      setError("Informe um valor com até duas casas decimais e uma probabilidade inteira entre 0 e 100."); return;
    }
    setSaving(true); setError("");
    try {
      const payload = { title: form.title.trim(), pipeline: form.pipeline, stage: form.stage, amount_cents: amount, probability, owner_id: form.owner_id || null, expected_close: form.expected_close || null, lost_reason: form.stage === "lost" ? form.lost_reason.trim() : null, ...(deal ? { version: deal.version } : { id: id.current, lead_id: form.lead_id }) };
      const response = await crmRequest<{ data: { deal: CrmDeal } }>(deal ? `/deals/${deal.id}` : "/deals", { method: deal ? "PATCH" : "POST", body: JSON.stringify(payload) });
      setDirty(false); onSaved(response.data.deal);
    } catch (err) {
      setError(err instanceof CrmRequestError && err.status === 409 ? deal ? "Esta oportunidade foi alterada por outra pessoa. Seu rascunho foi preservado. Copie as alterações, feche este painel, clique em Atualizar e reabra a oportunidade antes de salvar." : "Este cadastro pode ter sido salvo em uma tentativa anterior. Seu rascunho foi preservado. Copie as alterações, feche este painel, clique em Atualizar e confira as oportunidades antes de tentar novamente." : err instanceof Error ? err.message : "Erro ao salvar.");
    } finally { setSaving(false); }
  }
  async function saveActivity(event: FormEvent) {
    event.preventDefault(); if (!deal) return;
    setActivitySaving(true); setActivityError("");
    try {
      const response = await crmRequest<{ data: { activity: CrmActivity } }>("/activities", { method: "POST", body: JSON.stringify({ id: activityId.current, deal_id: deal.id, kind: activityForm.kind, title: activityForm.title.trim(), notes: activityForm.notes.trim() || null, due_at: activityForm.kind !== "note" && activityForm.due_at ? new Date(`${activityForm.due_at}:00-03:00`).toISOString() : null }) });
      onActivityChange(response.data.activity); activityId.current = crypto.randomUUID();
      setHistoryRevision((revision) => revision + 1);
      setActivityForm({ kind: "task", title: "", notes: "", due_at: "" });
    } catch (err) { setActivityError(err instanceof Error ? err.message : "Erro ao registrar atividade."); }
    finally { setActivitySaving(false); }
  }
  return <Dialog open onOpenChange={(open) => { if (!open) close(); }}>
    <DialogContent triggerRef={triggerRef} className="inset-y-0! left-auto! right-0! top-0! max-h-screen! w-full! max-w-2xl! translate-x-0! translate-y-0! rounded-none! p-0! flex flex-col">
      <div className="border-b border-tk-line p-6 pr-16">
        <DialogTitle>{deal ? "Detalhes da oportunidade" : "Nova oportunidade"}</DialogTitle>
        <DialogDescription>Contato, venda e próximos passos em um só lugar.</DialogDescription>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
        <Tabs defaultValue="details">
          <TabsList appearance="underline" aria-label="Detalhes comerciais">
            <TabsTrigger appearance="underline" value="details">Oportunidade</TabsTrigger>
            {deal && <><TabsTrigger appearance="underline" value="activities">Atividades</TabsTrigger><TabsTrigger appearance="underline" value="history">Histórico</TabsTrigger><TabsTrigger appearance="underline" value="email">E-mails</TabsTrigger></>}
          </TabsList>
          <TabsContent value="details" className="pt-5">
            <form onSubmit={save} className="space-y-5">
              <fieldset disabled={saving} className="space-y-5">
                <Input label="Nome da oportunidade" required maxLength={160} value={form.title} onChange={(e) => change("title", e.target.value)} />
                <label className={fieldClass}>Contato associado<select className={selectClass} required disabled={Boolean(deal)} value={form.lead_id} onChange={(e) => change("lead_id", e.target.value)}><option value="">Selecione um contato</option>{leads.map((l) => <option key={l.id} value={l.id}>{l.name} · {l.email}</option>)}</select></label>
                {!leads.length && <p className="text-sm text-tk-ink-muted">Nenhum contato carregado. <a className="font-semibold text-tk-brand underline" href="/admin/leads">Abra Leads para cadastrar ou verificar os contatos.</a></p>}
                {lead && <div className="rounded-tk-card border border-tk-line bg-tk-surface-2 p-4 text-sm"><p className="font-bold">{lead.organization || lead.name}</p><p className="break-all text-tk-ink-muted">{lead.email}{lead.phone ? ` · ${lead.phone}` : ""}</p><p className="mt-1 text-tk-ink-muted">{lead.courseInterest || lead.trainingTheme || lead.type}</p><a className="mt-2 inline-flex min-h-11 items-center font-semibold text-tk-brand underline" href={`/admin/leads?leadId=${encodeURIComponent(lead.id)}`}>Abrir cadastro completo do contato</a></div>}
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className={fieldClass}>Frente comercial<select className={selectClass} value={form.pipeline} onChange={(e) => change("pipeline", e.target.value)}>{Object.entries(PIPELINE_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
                  <label className={fieldClass}>Etapa<select className={selectClass} value={form.stage} onChange={(e) => change("stage", e.target.value)}>{STAGES.map((key) => <option key={key} value={key}>{STAGE_LABELS[key]}</option>)}</select></label>
                  <Input label="Valor da oportunidade (R$)" required inputMode="decimal" value={form.amount} onChange={(e) => change("amount", e.target.value)} hint="Ex.: 1200,50. Use 0 quando ainda não houver valor estimado." />
                  <Input label="Probabilidade de fechamento (%)" required type="number" min={0} max={100} step={1} value={form.probability} disabled={form.stage === "won" || form.stage === "lost"} onChange={(e) => change("probability", e.target.value)} hint="Estimativa informada pela equipe, usada na previsão ponderada." />
                  <label className={fieldClass}>Responsável<select className={selectClass} value={form.owner_id} onChange={(e) => change("owner_id", e.target.value)}><option value="">Sem responsável</option>{owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></label>
                  <Input label="Fechamento previsto" type="date" value={form.expected_close} onChange={(e) => change("expected_close", e.target.value)} />
                </div>
                {form.stage === "lost" && <Textarea label="Motivo da perda" required minLength={3} maxLength={500} value={form.lost_reason} onChange={(e) => change("lost_reason", e.target.value)} />}
              </fieldset>
              {error && <p role="alert" className="rounded-tk-card border border-tk-line bg-tk-surface-2 p-4 text-sm text-tk-error">{error}</p>}
              <p className="text-sm text-tk-ink-muted">Ganhar uma oportunidade registra o resultado comercial. Pagamento, matrícula e confirmação de turma seguem seus próprios controles.</p>
              <div className="flex flex-wrap justify-end gap-3 border-t border-tk-line pt-4"><Button type="button" variant="outline" onClick={close} disabled={saving}>Cancelar</Button><Button type="submit" loading={saving}>Salvar oportunidade</Button></div>
            </form>
          </TabsContent>
          {deal && <>
            <TabsContent value="activities" className="space-y-5 pt-5">
              <form onSubmit={saveActivity} className="space-y-4 rounded-tk-card border border-tk-line p-4">
                <h2 className="text-base font-bold">Registrar próximo passo</h2>
                <p className="text-sm text-tk-ink-muted">O registro organiza o trabalho da equipe. E-mails e ligações devem ser realizados pela equipe.</p>
                <fieldset disabled={activitySaving} className="space-y-4">
                  <label className={fieldClass}>Tipo de atividade<select className={selectClass} value={activityForm.kind} onChange={(e) => setActivityForm((f) => ({ ...f, kind: e.target.value }))}>{Object.entries(ACTIVITY_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
                  <Input label="Título da atividade" required maxLength={160} value={activityForm.title} onChange={(e) => setActivityForm((f) => ({ ...f, title: e.target.value }))} />
                  {activityForm.kind !== "note" && <Input label="Prazo (horário de Brasília)" type="datetime-local" required value={activityForm.due_at} onChange={(e) => setActivityForm((f) => ({ ...f, due_at: e.target.value }))} />}
                  <Textarea label="Observações" maxLength={4000} value={activityForm.notes} onChange={(e) => setActivityForm((f) => ({ ...f, notes: e.target.value }))} />
                </fieldset>
                {activityError && <p role="alert" className="text-sm text-tk-error">{activityError}</p>}
                <Button type="submit" loading={activitySaving}>Registrar atividade</Button>
              </form>
              <ul className="space-y-3" aria-label="Atividades da oportunidade">{activities.filter((a) => a.deal_id === deal.id).map((a) => <li key={a.id} className="rounded-tk-card border border-tk-line p-4"><Badge tone="neutral">{ACTIVITY_LABELS[a.kind]}</Badge><p className="mt-2 font-bold">{a.title}</p><p className="mt-1 text-sm text-tk-ink-muted">{a.completed_at ? `Concluída em ${formatDate(a.completed_at, true)}` : `Prazo: ${formatDate(a.due_at, true)}`}</p>{a.notes && <p className="mt-2 whitespace-pre-wrap wrap-break-word text-sm">{a.notes}</p>}</li>)}</ul>
            </TabsContent>
            <TabsContent value="history" className="space-y-4 pt-5">
              <h2 className="text-base font-bold">Histórico comercial</h2>
              {historyStatus === "loading" && <p role="status">Carregando histórico…</p>}
              {historyStatus === "error" && <p role="alert" className="text-tk-error">Não foi possível carregar o histórico. Reabra a oportunidade para tentar novamente.</p>}
              {historyStatus === "ready" && !events.length && <p>Nenhuma alteração registrada.</p>}
              {historyMore && <p className="text-sm text-tk-ink-muted">Exibindo as 200 alterações mais recentes.</p>}
              <ol className="space-y-3">{events.map((e) => <li key={e.id} className="border-l-2 border-tk-brand pl-4"><p className="font-semibold">{EVENT_LABELS[e.event_type] || "Alteração registrada"}</p><p className="text-sm text-tk-ink-muted">{formatDate(e.occurred_at, true)} · {owners.find((o) => o.id === e.actor_id)?.name || "Administrador"}</p><ul className="mt-2 space-y-1 text-sm">{historyChanges(e, owners).map((change) => <li key={change} className="wrap-break-word">{change}</li>)}</ul></li>)}</ol>
            </TabsContent>
            <TabsContent value="email" className="pt-5"><LeadTimeline leadId={deal.lead_id} /></TabsContent>
          </>}
        </Tabs>
      </div>
    </DialogContent>
  </Dialog>;
}

