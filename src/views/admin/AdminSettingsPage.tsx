"use client";

import { Bell, Building2, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

import { ADMIN_SETTINGS_AVAILABILITY } from "@/features/admin/settings/model/admin-settings";
import { cn } from "@/lib/utils";

export function AdminSettingsPage() {
  return (
    <div className="mx-auto max-w-[1440px] space-y-7">
      <header>
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-tk-accent-strong">Administração</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-tk-brand md:text-4xl">Configurações</h1>
          <p className="mt-2 text-base text-tk-ink-muted">Preferências institucionais e notificações são informativas neste painel.</p>
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-2">
        <SettingsCard
          icon={<Building2 className="h-5 w-5" />}
          title="Dados da empresa"
          description="Informações institucionais exibidas nos canais da RH Cursos."
          className="xl:row-span-2"
        >
          <p className="rounded-2xl bg-tk-surface-2 px-4 py-3 text-sm leading-6 text-tk-ink-muted">
            A identidade institucional é mantida pelo catálogo e pela configuração de implantação. Não há edição local persistente neste painel.
          </p>
        </SettingsCard>

        <SettingsCard
          icon={<Bell className="h-5 w-5" />}
          title="Notificações"
          description="Disponibilidade dos alertas operacionais."
        >
          <div role="status" className="rounded-2xl bg-tk-surface-2 px-4 py-4 text-sm leading-6 text-tk-ink-muted">
            {ADMIN_SETTINGS_AVAILABILITY.notifications === "unavailable"
              ? "Preferências de notificação ainda não possuem uma fonte configurada neste painel."
              : null}
          </div>
        </SettingsCard>

        <SettingsCard
          icon={<ShieldCheck className="h-5 w-5" />}
          title="Equipe de acesso"
          description="Consulta de pessoas e papéis administrativos."
        >
          <p role="status" className="rounded-2xl bg-tk-surface-2 px-4 py-4 text-sm leading-6 text-tk-ink-muted">
            {ADMIN_SETTINGS_AVAILABILITY.accessRoster === "unavailable"
              ? "A lista de acessos e a gestão de permissões não estão disponíveis neste painel. Consulte a fonte de autenticação autorizada."
              : null}
          </p>
        </SettingsCard>
      </div>
    </div>
  );
}

function SettingsCard({ icon, title, description, children, className }: {
  icon: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-3xl border border-tk-line bg-tk-surface p-6 shadow-tk-card md:p-8", className)}>
      <div className="mb-6 flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-tk-accent-soft text-tk-brand">{icon}</span>
        <div>
          <h2 className="text-xl font-bold text-tk-ink">{title}</h2>
          <p className="mt-1 text-sm leading-6 text-tk-ink-muted">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}
