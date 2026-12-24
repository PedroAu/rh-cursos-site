import { ArrowDown, ArrowRight, CheckCircle2, Repeat2 } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Link } from "@/lib/router-compat";
import { cn } from "@/lib/utils";
import { buildProcessStageHref, getProcessStage, PROCESS_STAGES, type ProcessQuery } from "@/features/admin/processo/processo-rh";
import styles from "@/features/admin/processo/processo.module.css";

export function AdminProcessPage({ query = {} }: { query?: ProcessQuery }) {
  const selected = getProcessStage(query.etapa);
  const selectedNumber = PROCESS_STAGES.indexOf(selected) + 1;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-tk-brand">Guia da operação · turmas abertas</p>
          <h1 className="mt-1 font-display text-[1.9rem] font-bold tracking-tight text-tk-ink">Processo da RH</h1>
          <p className="mt-2 text-sm leading-6 text-tk-ink-muted">
            Do planejamento ao pós-curso. Selecione uma etapa para consultar atividades, responsáveis e critérios para avançar.
          </p>
        </div>
        <Link to="/admin" className="text-sm font-semibold text-tk-brand hover:underline">Voltar à visão geral</Link>
      </header>

      <Card className="p-4 sm:p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-tk-ink">Da demanda à próxima turma</h2>
          <span className="text-xs text-tk-ink-muted">Direção centrada em eSocial</span>
        </div>
        <nav className={styles.map} aria-label="Etapas do processo da RH">
          <ol className={styles.steps}>
            {PROCESS_STAGES.map((stage, index) => {
              const active = stage.id === selected.id;
              return (
                <li key={stage.id} className={styles.node}>
                  <Link
                    to={buildProcessStageHref(stage.id, query)}
                    aria-label={`Etapa ${index + 1}: ${stage.title}`}
                    aria-current={active ? "step" : undefined}
                    className={cn(
                      "flex min-h-[110px] h-full flex-col items-start gap-2 rounded-tk-button border p-4 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tk-focus focus-visible:ring-offset-2",
                      active ? "border-tk-brand bg-tk-accent-soft text-tk-ink" : "border-tk-line bg-tk-surface text-tk-ink hover:border-tk-brand"
                    )}
                  >
                    <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold", active ? "tk-button-on-strong bg-tk-brand" : "bg-tk-surface-2 text-tk-ink-muted")}>{index + 1}</span>
                    <span className="text-sm font-semibold">{stage.title}</span>
                    <span className="text-xs text-tk-ink-muted">{stage.summary}</span>
                  </Link>
                  {index < PROCESS_STAGES.length - 1 ? <ArrowRight className={styles.arrow} size={20} aria-hidden="true" /> : null}
                </li>
              );
            })}
          </ol>
        </nav>
        <div className="mt-6 flex items-center justify-center gap-2 text-sm text-tk-ink-muted">
          <Repeat2 size={18} className="shrink-0" aria-hidden="true" />
          <p>Dúvidas, resultados e novas necessidades orientam a próxima demanda.</p>
        </div>
      </Card>

      <Card aria-labelledby="process-stage-title" className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-tk-line pb-5">
          <div>
            <p className="text-sm font-semibold text-tk-brand">Etapa {selectedNumber} de 8 · consulta</p>
            <h2 id="process-stage-title" className="mt-1 font-display text-xl font-bold text-tk-ink">{selected.title}</h2>
          </div>
          <div className="max-w-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-tk-ink-muted">Responsáveis por função</p>
            <p className="mt-1 text-sm text-tk-ink">{selected.owners}</p>
          </div>
        </div>
        <div className="mt-5 grid gap-6 xl:grid-cols-2">
          <section aria-labelledby="process-activities-title">
            <h3 id="process-activities-title" className="text-sm font-semibold text-tk-ink">O que acontece</h3>
            <ol className="mt-4 space-y-4">
              {selected.activities.map((activity, index) => (
                <li key={activity} className="flex items-start gap-3 text-sm leading-6 text-tk-ink">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-tk-surface-2 text-xs font-semibold text-tk-ink-muted">{index + 1}</span>
                  <span>{activity}</span>
                </li>
              ))}
            </ol>
          </section>
          <section className="space-y-5" aria-labelledby="process-output-title">
            <div>
              <h3 id="process-output-title" className="flex items-center gap-2 text-sm font-semibold text-tk-ink"><CheckCircle2 size={17} className="text-tk-brand" aria-hidden="true" />Entrega esperada</h3>
              <p className="mt-2 text-sm leading-6 text-tk-ink">{selected.result}</p>
            </div>
            <div className="rounded-tk-button bg-tk-surface-2 p-4">
              <h3 className="text-sm font-semibold text-tk-ink">Antes de avançar</h3>
              <p className="mt-2 text-sm leading-6 text-tk-ink">{selected.checkpoint}</p>
            </div>
          </section>
        </div>
        <div className="mt-6 border-t border-tk-line pt-5">
          <h3 className="text-sm font-semibold text-tk-ink">Abrir módulos relacionados</h3>
          <div className="mt-3 flex flex-wrap gap-3">
            {selected.links.map((link) => (
              <Link key={link.to} to={link.to} className="inline-flex min-h-11 items-center gap-2 rounded-tk-button border border-tk-line px-4 py-2 text-sm font-semibold text-tk-brand hover:bg-tk-accent-soft focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tk-focus focus-visible:ring-offset-2">
                {link.label}<ArrowRight size={16} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </Card>

      <div className="flex items-start gap-3 text-sm leading-6 text-tk-ink-muted">
        <ArrowDown size={18} className="mt-1 shrink-0" aria-hidden="true" />
        <p>Este é um guia do processo. A etapa selecionada não representa o andamento de uma turma. Abertura de inscrições, confirmação da realização, recebimento e certificado têm controles próprios. Referência de operação: 07/10/2026.</p>
      </div>
    </div>
  );
}
