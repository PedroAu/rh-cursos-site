"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, CalendarClock, CheckCircle2, Download, Plus, RefreshCw, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { crmRequest } from "@/features/admin/crm/client";
import { DealEditor, selectClass } from "@/features/admin/crm/deal-editor";
import { ACTIVITY_LABELS, buildCrmMetrics, dealHealth, DEFAULT_FILTERS, filterDeals, formatDate, formatMoney, HEALTH_LABELS, isOpen, nextActivity, PIPELINE_LABELS, STAGES, STAGE_LABELS, type CrmFilters } from "@/features/admin/crm/model";
import type { CrmActivity, CrmDeal, CrmOwner, CrmWorkspaceResponse } from "@/features/admin/crm/types";
import { useAppStore } from "@/lib/app-store";
import { Link } from "@/lib/router-compat";
import { neutralizeCsvFormula } from "@/lib/utils/csv-export";

const EMPTY_DEALS: CrmDeal[] = [];
const EMPTY_ACTIVITIES: CrmActivity[] = [];
const EMPTY_OWNERS: CrmOwner[] = [];
const panel = "rounded-tk-card border border-tk-line bg-tk-surface";
function mergeById<T extends { id: string }>(before: T[], after: T[]) { return [...new Map([...before, ...after].map((row) => [row.id, row])).values()]; }
function HealthBadge({ deal, activities, days, incomplete, now }: { deal: CrmDeal; activities: CrmActivity[]; days: number; incomplete: boolean; now: number }) {
  const health = dealHealth(deal, activities, now, days);
  if (incomplete && isOpen(deal)) return <Badge tone="neutral">Atividades incompletas</Badge>;
  return <Badge tone={health.key === "overdue" ? "error" : health.key === "healthy" ? "success" : "neutral"}>{health.label}</Badge>;
}

export function CrmPage() {
  const { leads } = useAppStore();
  const [workspace, setWorkspace] = useState<CrmWorkspaceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filters, setFilters] = useState<CrmFilters>(DEFAULT_FILTERS);
  const [staleDays, setStaleDays] = useState(7);
  const [tab, setTab] = useState("pipeline");
  const [editor, setEditor] = useState<{ deal: CrmDeal | null; leadId?: string } | null>(null);
  const [activityStatus, setActivityStatus] = useState("pending");
  const [contactSearch, setContactSearch] = useState("");
  const [contactPage, setContactPage] = useState(1);
  const [pendingActivity, setPendingActivity] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const editorTrigger = useRef<HTMLElement | null>(null);
  const activeRequest = useRef<AbortController | null>(null);
  const refresh = useCallback(async (append = false, offset = 0) => {
    activeRequest.current?.abort();
    const controller = new AbortController(); activeRequest.current = controller;
    setLoading(true); setError("");
    try {
      const response = await crmRequest<CrmWorkspaceResponse>(`?limit=200&offset=${offset}`, { signal: controller.signal });
      setWorkspace((previous) => append && previous ? {
        ...response, data: {
          deals: mergeById(previous.data.deals, response.data.deals),
          activities: mergeById(previous.data.activities, response.data.activities),
          owners: mergeById(previous.data.owners, response.data.owners),
        }, truncated: { activities: previous.truncated.activities || response.truncated.activities, owners: previous.truncated.owners || response.truncated.owners },
      } : response);
    } catch (err) { if (err instanceof Error && err.name !== "AbortError") setError(err.message); }
    finally { if (!controller.signal.aborted) setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); return () => activeRequest.current?.abort(); }, [refresh]);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60000);
    return () => window.clearInterval(timer);
  }, []);
  const deals = workspace?.data.deals ?? EMPTY_DEALS;
  const activities = workspace?.data.activities ?? EMPTY_ACTIVITIES;
  const owners = workspace?.data.owners ?? EMPTY_OWNERS;
  const incomplete = Boolean(workspace?.truncated.activities);
  const visible = useMemo(() => filterDeals(deals, leads, activities, incomplete ? { ...filters, health: "all" } : filters, now, staleDays), [deals, leads, activities, filters, staleDays, incomplete, now]);
  const metrics = useMemo(() => buildCrmMetrics(visible, activities, now, staleDays), [visible, activities, staleDays, now]);
  const leadMap = useMemo(() => new Map(leads.map((l) => [l.id, l])), [leads]);
  const ownerMap = useMemo(() => new Map(owners.map((o) => [o.id, o.name])), [owners]);
  const shownIds = new Set(visible.map((d) => d.id));
  const shownActivities = activities.filter((a) => shownIds.has(a.deal_id) && a.kind !== "note")
    .filter((a) => activityStatus === "all" || (activityStatus === "completed" ? Boolean(a.completed_at) : activityStatus === "overdue" ? !a.completed_at && a.due_at && Date.parse(a.due_at) < now : !a.completed_at))
    .sort((a, b) => (a.due_at ?? "9999").localeCompare(b.due_at ?? "9999"));
  const shownContacts = leads.filter((lead) => `${lead.name} ${lead.email} ${lead.organization ?? ""}`.toLocaleLowerCase("pt-BR").includes(contactSearch.toLocaleLowerCase("pt-BR")));
  function changeFilter(key: keyof CrmFilters, value: string) { setFilters((previous) => ({ ...previous, [key]: value })); }
  function openEditor(deal: CrmDeal | null, trigger: HTMLElement, leadId?: string) { editorTrigger.current = trigger; setEditor({ deal, leadId }); }
  function onSaved(deal: CrmDeal) {
    setWorkspace((current) => current ? { ...current, data: { ...current.data, deals: mergeById(current.data.deals, [deal]) }, counts: { ...current.counts, deals: current.counts.deals + (current.data.deals.some((d) => d.id === deal.id) ? 0 : 1) } } : current);
    setEditor(null); setNotice("Oportunidade salva.");
  }
  function onActivityChange(activity: CrmActivity) {
    setWorkspace((current) => current ? { ...current, data: { ...current.data, activities: mergeById(current.data.activities, [activity]) } } : current);
    setNotice("Atividade registrada.");
  }
  async function complete(activity: CrmActivity) {
    if (pendingActivity) return;
    setPendingActivity(activity.id); setError("");
    try {
      const response = await crmRequest<{ data: { activity: CrmActivity } }>(`/activities/${activity.id}`, { method: "PATCH", body: JSON.stringify({ completed: !activity.completed_at }) });
      onActivityChange(response.data.activity); setNotice(response.data.activity.completed_at ? "Atividade concluída." : "Atividade reaberta.");
    } catch (err) { setError(err instanceof Error ? err.message : "Erro ao atualizar atividade."); }
    finally { setPendingActivity(null); }
  }
  function exportCsv() {
    const rows = [["Oportunidade", "Contato", "Organização", "Frente", "Etapa", "Valor R$", "Probabilidade %", "Responsável", "Fechamento previsto", "Motivo da perda"], ...visible.map((d) => [d.title, leadMap.get(d.lead_id)?.name ?? "", leadMap.get(d.lead_id)?.organization ?? "", PIPELINE_LABELS[d.pipeline], STAGE_LABELS[d.stage], (d.amount_cents / 100).toFixed(2), String(d.probability), ownerMap.get(d.owner_id ?? "") ?? "", d.expected_close ?? "", d.lost_reason ?? ""])];
    const csv = rows.map((r) => r.map((cell) => `"${neutralizeCsvFormula(cell).replaceAll('"', '""')}"`).join(";")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "oportunidades-rh-cursos.csv"; anchor.click(); URL.revokeObjectURL(url);
  }
  const monthly = new Map<string, { total: number; weighted: number }>();
  visible.filter(isOpen).forEach((deal) => { const key = deal.expected_close?.slice(0, 7) ?? "Sem data"; const group = monthly.get(key) ?? { total: 0, weighted: 0 }; group.total += deal.amount_cents; group.weighted += deal.amount_cents * deal.probability / 100; monthly.set(key, group); });
  const lostReasons = new Map<string, number>();
  visible.filter((d) => d.stage === "lost").forEach((deal) => { const key = deal.lost_reason || "Não informado"; lostReasons.set(key, (lostReasons.get(key) ?? 0) + 1); });

  return <div className="space-y-6">
    <header className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
      <div><p className="text-xs font-bold uppercase tracking-widest text-tk-brand">Relacionamento e vendas</p><h1 className="mt-1 font-display text-3xl font-bold text-tk-ink">CRM comercial</h1><p className="mt-2 text-sm text-tk-ink-muted">Uma visão da carteira, com contexto e um próximo passo para cada venda.</p></div>
      <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => void refresh()} loading={loading} aria-label="Atualizar CRM"><RefreshCw size={16} />Atualizar</Button><Button disabled={!workspace || loading} onClick={(e) => openEditor(null, e.currentTarget)}><Plus size={18} />Nova oportunidade</Button></div>
    </header>
    {notice && <p role="status" className="text-sm font-semibold text-tk-success">{notice}</p>}
    {error && <div role="alert" className={`${panel} flex flex-wrap items-center justify-between gap-3 p-5`}><div><p className="font-bold text-tk-error">Não foi possível concluir a operação</p><p className="mt-1 text-sm text-tk-ink-muted">{error}</p></div><Button variant="outline" onClick={() => void refresh()}>Tentar novamente</Button></div>}
    {loading && !workspace && <p role="status" className={`${panel} p-8`}>Carregando oportunidades e atividades…</p>}
    {workspace && <>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[{ label: "Carteira em aberto", value: formatMoney(metrics.openAmount), hint: `${metrics.openCount} oportunidades abertas` }, { label: "Previsão ponderada", value: formatMoney(metrics.weightedAmount), hint: "Valor × probabilidade informada" }, { label: "Oportunidades ganhas", value: formatMoney(metrics.wonAmount), hint: "Valor comercial, sem confirmação de pagamento" }, { label: "Taxa de ganho", value: metrics.winRate === null ? "—" : `${metrics.winRate}%`, hint: "Ganhas ÷ (ganhas + perdidas)" }].map((metric) => <div key={metric.label} className={`${panel} p-5`}><p className="text-sm font-semibold text-tk-ink-muted">{metric.label}</p><p className="mt-3 break-words text-2xl font-bold tabular-nums text-tk-ink">{metric.value}</p><p className="mt-2 text-sm text-tk-ink-muted">{metric.hint}</p></div>)}
      </div>
      <div className={`${panel} p-4`}>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <Input label="Buscar oportunidades" placeholder="Venda, contato ou organização" value={filters.search} onChange={(e) => changeFilter("search", e.target.value)} />
          <label className="grid gap-2 text-sm font-semibold">Frente comercial<select className={selectClass} value={filters.pipeline} onChange={(e) => changeFilter("pipeline", e.target.value)}><option value="all">Todas as frentes</option>{Object.entries(PIPELINE_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
          <label className="grid gap-2 text-sm font-semibold">Responsável<select className={selectClass} value={filters.owner} onChange={(e) => changeFilter("owner", e.target.value)}><option value="all">Todos os responsáveis</option><option value="unassigned">Sem responsável</option>{owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></label>
          <label className="grid gap-2 text-sm font-semibold">Atenção necessária<select className={selectClass} disabled={incomplete} value={incomplete ? "all" : filters.health} onChange={(e) => changeFilter("health", e.target.value)}><option value="all">Todas as situações</option>{Object.entries(HEALTH_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
          <label className="grid gap-2 text-sm font-semibold">Resultado<select className={selectClass} value={filters.outcome} onChange={(e) => changeFilter("outcome", e.target.value)}><option value="all">Todas as oportunidades</option><option value="open">Em aberto</option><option value="won">Ganhas</option><option value="lost">Perdidas</option></select></label>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm"><p className="text-tk-ink-muted">{visible.length} de {deals.length} carregadas · {workspace.counts.deals} no CRM. Indicadores seguem os filtros e o conjunto carregado.</p><Button variant="ghost" onClick={() => setFilters(DEFAULT_FILTERS)}>Limpar filtros</Button></div>
        {(incomplete || workspace.truncated.owners) && <p role="status" className="mt-3 text-sm text-tk-ink-muted">{incomplete ? "A lista de atividades está incompleta. Os alertas de ausência e inatividade estão indisponíveis; a fila mostra somente os registros carregados." : "A lista de responsáveis está incompleta. Alguns nomes podem não aparecer."}</p>}
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList appearance="underline" aria-label="Visões do CRM">{[["pipeline", "Funil"], ["list", "Oportunidades"], ["activities", "Atividades"], ["reports", "Indicadores"], ["contacts", "Contatos"]].map(([key, label]) => <TabsTrigger key={key} appearance="underline" value={key}>{label}</TabsTrigger>)}</TabsList>
        <TabsContent value="pipeline" className="pt-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-tk-ink-muted">Abra uma oportunidade para avançar a etapa e registrar o próximo passo.</p><label className="flex items-center gap-2 text-sm">Inatividade<select className={`${selectClass} !w-auto`} value={staleDays} onChange={(e) => setStaleDays(Number(e.target.value))}><option value={7}>7 dias</option><option value={14}>14 dias</option><option value={30}>30 dias</option></select></label></div>
          {!deals.length && <div className={`${panel} mb-5 p-6`}><h2 className="text-base font-bold">Comece sua carteira comercial</h2><p className="mt-2 text-sm text-tk-ink-muted">Associe um contato existente a uma oportunidade e registre valor, responsável e próximo passo.</p></div>}
          {!!deals.length && !visible.length && <p role="status" className="mb-4 text-sm">Nenhuma oportunidade corresponde aos filtros.</p>}
          <div role="region" aria-label="Funil de oportunidades" tabIndex={0} className="overflow-x-auto pb-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tk-focus"><div className="grid items-start gap-4 sm:grid-cols-2 xl:min-w-[1080px] xl:grid-cols-5">
            {STAGES.map((stage) => {
              const stageDeals = visible.filter((d) => d.stage === stage);
              return <section key={stage} className="min-w-0 rounded-tk-card border border-tk-line bg-tk-surface-2 p-3" aria-label={`Etapa ${STAGE_LABELS[stage]}`}>
                <div className="mb-4 border-b-2 border-tk-brand pb-3"><div className="flex items-center justify-between gap-2"><h2 className="text-base font-bold">{STAGE_LABELS[stage]}</h2><Badge tone="neutral">{stageDeals.length}</Badge></div><p className="mt-1 text-sm text-tk-ink-muted">{formatMoney(stageDeals.reduce((sum, d) => sum + d.amount_cents, 0))}</p></div>
                <div className="space-y-3">{stageDeals.map((deal) => {
                  const lead = leadMap.get(deal.lead_id); const next = nextActivity(deal.id, activities);
                  return <article key={deal.id} className={`${panel} p-4`} aria-label={`Oportunidade ${deal.title}`}>
                    <Badge tone="neutral">{PIPELINE_LABELS[deal.pipeline]}</Badge>
                    <button type="button" className="mt-2 min-h-11 w-full break-words text-left font-bold text-tk-brand underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tk-focus" onClick={(e) => openEditor(deal, e.currentTarget)}>{deal.title}</button>
                    <p className="break-words text-sm text-tk-ink-muted">{lead?.organization || lead?.name || "Contato associado"}</p>
                    <p className="mt-3 text-lg font-bold tabular-nums">{formatMoney(deal.amount_cents)}</p>
                    <p className="mt-1 text-sm text-tk-ink-muted">{deal.probability}% · {ownerMap.get(deal.owner_id ?? "") || "Sem responsável"}</p>
                    <div className="mt-3"><HealthBadge deal={deal} activities={activities} days={staleDays} incomplete={incomplete} now={now} /></div>
                    <p className="mt-3 break-words border-t border-tk-line pt-3 text-sm text-tk-ink-muted">{next ? `${ACTIVITY_LABELS[next.kind]}: ${next.title} · ${formatDate(next.due_at)}` : isOpen(deal) ? incomplete ? "Próxima atividade não verificada" : "Defina um próximo passo" : `Resultado: ${STAGE_LABELS[deal.stage]}`}</p>
                  </article>;
                })}{!stageDeals.length && <p className="py-4 text-sm text-tk-ink-muted">Nenhuma oportunidade nesta etapa.</p>}</div>
              </section>;
            })}
          </div></div>
        </TabsContent>
        <TabsContent value="list" className="pt-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-base font-bold">Carteira de oportunidades</h2><Button variant="outline" onClick={exportCsv} disabled={!visible.length}><Download size={16} />Exportar seleção</Button></div>
          <div className={panel}><Table scrollLabel="Lista de oportunidades" className="min-w-[900px]"><TableHeader><TableRow>{["Oportunidade / contato", "Etapa", "Valor", "Probabilidade", "Responsável", "Fechamento", "Situação"].map((label) => <TableHead key={label}>{label}</TableHead>)}</TableRow></TableHeader><TableBody>{visible.map((deal) => <TableRow key={deal.id}><TableCell><button className="min-h-11 text-left font-semibold text-tk-brand underline" onClick={(e) => openEditor(deal, e.currentTarget)}>{deal.title}</button><p className="text-tk-ink-muted">{leadMap.get(deal.lead_id)?.name}</p></TableCell><TableCell>{STAGE_LABELS[deal.stage]}</TableCell><TableCell>{formatMoney(deal.amount_cents)}</TableCell><TableCell>{deal.probability}%</TableCell><TableCell>{ownerMap.get(deal.owner_id ?? "") || "Sem responsável"}</TableCell><TableCell>{formatDate(deal.expected_close)}</TableCell><TableCell><HealthBadge deal={deal} activities={activities} days={staleDays} incomplete={incomplete} now={now} /></TableCell></TableRow>)}</TableBody></Table>{!visible.length && <p className="p-6 text-sm text-tk-ink-muted">Nenhuma oportunidade corresponde aos filtros.</p>}</div>
        </TabsContent>
        <TabsContent value="activities" className="space-y-4 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-base font-bold">Próximos passos da equipe</h2><p className="mt-1 text-sm text-tk-ink-muted">Agendar um e-mail ou uma ligação cria uma atividade para a equipe realizar.</p></div><label className="grid gap-2 text-sm">Exibir atividades<select className={selectClass} value={activityStatus} onChange={(e) => setActivityStatus(e.target.value)}><option value="pending">Pendentes</option><option value="overdue">Vencidas</option><option value="completed">Concluídas</option><option value="all">Todas</option></select></label></div>
          {!shownActivities.length && <p className={`${panel} p-6`}>Nenhuma atividade neste recorte.</p>}
          {shownActivities.map((activity) => {
            const deal = deals.find((d) => d.id === activity.deal_id);
            if (!deal) return null;
            const overdue = !activity.completed_at && activity.due_at && Date.parse(activity.due_at) < now;
            return <article key={activity.id} className={`${panel} flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center`}><div className="min-w-0"><Badge tone={overdue ? "error" : "neutral"}>{ACTIVITY_LABELS[activity.kind]}{overdue ? " · Vencida" : activity.completed_at ? " · Concluída" : " · Pendente"}</Badge><h3 className="mt-2 break-words text-base font-bold">{activity.title}</h3><button className="min-h-11 text-left text-sm text-tk-brand underline" onClick={(e) => openEditor(deal, e.currentTarget)}>{deal.title}</button><p className="text-sm text-tk-ink-muted"><CalendarClock size={14} className="mr-1 inline" />{formatDate(activity.due_at, true)} · {ownerMap.get(deal.owner_id ?? "") || "Sem responsável"}</p>{activity.notes && <p className="mt-2 whitespace-pre-wrap break-words text-sm text-tk-ink-muted">{activity.notes}</p>}</div><Button variant="outline" onClick={() => void complete(activity)} disabled={Boolean(pendingActivity)} loading={pendingActivity === activity.id}><CheckCircle2 size={16} />{activity.completed_at ? "Reabrir atividade" : "Concluir atividade"}</Button></article>;
          })}
        </TabsContent>
        <TabsContent value="reports" className="space-y-5 pt-5">
          <div className="grid gap-4 md:grid-cols-3">{[{ label: "Oportunidades pedindo atenção", value: incomplete ? "Dados incompletos" : String(metrics.atRisk), hint: `Prazos, ausência de próximo passo ou ${staleDays} dias sem interação` }, { label: "Atividades vencidas", value: String(metrics.overdueActivities), hint: incomplete ? "Somente atividades carregadas" : "Pendentes com prazo anterior ao momento atual" }, { label: "Sem próxima atividade", value: incomplete ? "Dados incompletos" : String(metrics.unscheduled), hint: "Oportunidades abertas sem tarefa, ligação, e-mail ou reunião pendente" }].map((item) => <div key={item.label} className={`${panel} p-5`}><h2 className="text-sm font-semibold text-tk-ink-muted">{item.label}</h2><p className="mt-3 text-2xl font-bold">{item.value}</p><p className="mt-2 text-sm text-tk-ink-muted">{item.hint}</p></div>)}</div>
          <div className="grid gap-5 lg:grid-cols-2"><section className={`${panel} p-5`}><h2 className="text-base font-bold">Previsão por mês de fechamento</h2><p className="mt-2 text-sm text-tk-ink-muted">Estimativa das oportunidades abertas. Probabilidades informadas pela equipe.</p><Table scrollLabel="Previsão por mês"><TableHeader><TableRow><TableHead>Mês</TableHead><TableHead>Em aberto</TableHead><TableHead>Ponderado</TableHead></TableRow></TableHeader><TableBody>{[...monthly].sort(([a], [b]) => a.localeCompare(b)).map(([month, values]) => <TableRow key={month}><TableCell>{month}</TableCell><TableCell>{formatMoney(values.total)}</TableCell><TableCell>{formatMoney(Math.round(values.weighted))}</TableCell></TableRow>)}</TableBody></Table>{!monthly.size && <p className="mt-4 text-sm">Nenhuma oportunidade aberta neste recorte.</p>}</section><section className={`${panel} p-5`}><h2 className="text-base font-bold">Motivos de perda</h2><ul className="mt-4 space-y-3">{[...lostReasons].sort((a, b) => b[1] - a[1]).map(([reason, count]) => <li key={reason} className="flex justify-between gap-3 border-b border-tk-line pb-3 text-sm"><span className="min-w-0 break-words">{reason}</span><Badge tone="neutral">{count}</Badge></li>)}</ul>{!lostReasons.size && <p className="mt-4 text-sm">Nenhuma perda registrada neste recorte.</p>}</section></div>
        </TabsContent>
        <TabsContent value="contacts" className="space-y-4 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="text-base font-bold">Contatos e organizações</h2><p className="mt-1 text-sm text-tk-ink-muted">Cadastro existente associado às oportunidades carregadas.</p></div><Button asChild variant="outline"><Link to="/admin/leads"><Users size={16} />Gerenciar contatos</Link></Button></div>
          <Input label="Buscar contatos" placeholder="Nome, e-mail ou organização" value={contactSearch} onChange={(e) => { setContactSearch(e.target.value); setContactPage(1); }} />
          <div className={panel}><Table scrollLabel="Contatos e oportunidades" className="min-w-[700px]"><TableHeader><TableRow>{["Contato", "Organização", "Oportunidades carregadas", "Relacionamento"].map((label) => <TableHead key={label}>{label}</TableHead>)}</TableRow></TableHeader><TableBody>{shownContacts.slice((contactPage - 1) * 50, contactPage * 50).map((lead) => <TableRow key={lead.id}><TableCell><p className="font-semibold">{lead.name}</p><p className="text-tk-ink-muted">{lead.email}</p></TableCell><TableCell>{lead.organization || "Não informada"}</TableCell><TableCell>{deals.filter((d) => d.lead_id === lead.id).length}</TableCell><TableCell><Button variant="outline" onClick={(e) => openEditor(null, e.currentTarget, lead.id)}>Nova oportunidade<ArrowRight size={16} /></Button></TableCell></TableRow>)}</TableBody></Table>{!shownContacts.length && <p className="p-6 text-sm">Nenhum contato encontrado. Cadastre um contato em Leads para associar à venda.</p>}</div>
          {shownContacts.length > 50 && <div className="flex items-center justify-between gap-3"><Button variant="outline" disabled={contactPage === 1} onClick={() => setContactPage((page) => page - 1)}>Anterior</Button><p className="text-sm">Página {contactPage} de {Math.ceil(shownContacts.length / 50)}</p><Button variant="outline" disabled={contactPage * 50 >= shownContacts.length} onClick={() => setContactPage((page) => page + 1)}>Próxima</Button></div>}
        </TabsContent>
      </Tabs>
      {workspace.pagination.has_more && <div className={`${panel} flex flex-wrap items-center justify-between gap-3 p-4`}><p className="text-sm text-tk-ink-muted">Há mais oportunidades no CRM. Carregue as próximas para ampliar o recorte.</p><Button variant="outline" onClick={() => void refresh(true, workspace.pagination.offset + workspace.pagination.limit)} loading={loading}>Carregar mais oportunidades</Button></div>}
    </>}
    {editor && <DealEditor key={editor.deal?.id ?? `new-${editor.leadId ?? ""}`} deal={editor.deal} leadId={editor.leadId} leads={leads} owners={owners} activities={activities} triggerRef={editorTrigger} onClose={() => setEditor(null)} onSaved={onSaved} onActivityChange={onActivityChange} />}
  </div>;
}
