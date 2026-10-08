"use client";

import { AlertCircle, RotateCcw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import type { StudentPortalData } from "@/lib/supabase/portal-data";
import type { PortalServerState } from "@/lib/supabase/portal-server";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(value));
}

type StudentPortalProps = {
  initialData?: StudentPortalData;
  initialError?: string;
  state?: PortalServerState<StudentPortalData>;
};

export function StudentPortal({ initialData, initialError, state }: StudentPortalProps) {
  const resolvedState = state ?? (initialData ? { status: "ready" as const, data: initialData } : { status: "unavailable" as const });

  if (resolvedState.status === "session-expired") {
    return (
      <div role="alert" className="rounded-tk-card border border-[color:var(--rh-v3-warning)] bg-tk-surface px-5 py-4 text-sm text-tk-ink">
        <p className="font-semibold">Sua sessão expirou</p>
        <p className="mt-1 text-tk-ink-muted">Entre novamente para consultar suas inscrições.</p>
        <Button asChild className="mt-4"><a href="/login?status=required&next=/aluno">Entrar novamente</a></Button>
      </div>
    );
  }

  if (resolvedState.status === "unavailable") {
    const message = initialError ?? "Não foi possível carregar o portal do aluno.";
    return (
      <div role="alert" className="rounded-tk-card border border-[color:var(--rh-v3-warning)] bg-tk-surface px-5 py-4 text-sm text-tk-ink">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[color:var(--rh-v3-warning)]" aria-hidden="true" />
          <div>
            <p className="font-semibold">Portal do aluno indisponível</p>
            <p className="mt-1 text-tk-ink-muted">{message}</p>
            <Button asChild variant="outline" className="mt-4">
              <a href="/aluno">
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Tentar novamente
              </a>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const data = resolvedState.data;

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1.5">
        <h1 className="text-3xl font-bold text-tk-ink">Portal do aluno</h1>
        <p className="text-tk-ink-muted">Consulte suas inscrições e os dados vinculados à sua conta.</p>
      </header>

      <section
        className="grid scroll-mt-24 grid-cols-1 gap-4 md:grid-cols-3"
        id="perfil"
        aria-labelledby="student-profile-heading"
        tabIndex={-1}
      >
        <h2 id="student-profile-heading" className="sr-only">Meu perfil</h2>
        <Card>
          <p className="text-sm text-tk-ink-muted">Aluno</p>
          <h3 className="mt-1.5 text-xl font-semibold text-tk-ink">{data.profile.name}</h3>
          <p className="mt-2 break-words text-tk-ink">{data.profile.email}</p>
          <p className="text-tk-ink">{data.profile.phone || "Telefone não informado"}</p>
        </Card>
        <Card>
          <p className="text-sm text-tk-ink-muted">Organização</p>
          <h3 className="mt-1.5 text-lg font-semibold text-tk-ink">{data.profile.organization || "Não informada"}</h3>
          <p className="mt-2 text-tk-ink">{data.profile.jobTitle || "Cargo não informado"}</p>
        </Card>
        <Card>
          <p className="text-sm text-tk-ink-muted">Inscrições</p>
          <p className="mt-1.5 text-2xl font-bold text-tk-ink">{data.enrollments.length}</p>
          <p className="mt-2 text-tk-ink">Registros vinculados à sua conta autenticada.</p>
        </Card>
      </section>

      <section id="inscricoes" aria-labelledby="student-enrollments-heading" tabIndex={-1} className="scroll-mt-24">
        <Card>
          <div className="mb-4">
            <h2 id="student-enrollments-heading" className="text-xl font-semibold text-tk-ink">Minhas inscrições</h2>
            <p className="text-tk-ink-muted">O status abaixo se refere somente à inscrição.</p>
          </div>

          {data.enrollments.length === 0 ? (
            <div className="rounded-tk-card bg-tk-surface-2 p-8 text-center">
              <p className="font-semibold text-tk-ink">Nenhuma inscrição encontrada</p>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-tk-ink-muted">
                Sua conta ainda não possui inscrições vinculadas.
              </p>
            </div>
          ) : (
            <Table className="min-w-[680px]" scrollLabel="Tabela de inscrições do aluno">
              <TableHeader>
                <TableRow>
                  <TableHead>Curso</TableHead>
                  <TableHead>Turma</TableHead>
                  <TableHead>Status da inscrição</TableHead>
                  <TableHead>Inscrição realizada</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.enrollments.map((enrollment) => (
                  <TableRow key={enrollment.id}>
                    <TableCell>{enrollment.class?.course?.title ?? "Curso indisponível"}</TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        <span>{enrollment.class ? formatDate(enrollment.class.startDate) : "Data indisponível"}</span>
                        <span className="text-sm text-tk-ink-muted">
                          {enrollment.class?.modality ?? "Modalidade indisponível"}
                          {enrollment.class?.location ? ` • ${enrollment.class.location}` : ""}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell><Badge variant="muted">{enrollment.status}</Badge></TableCell>
                    <TableCell>{formatDate(enrollment.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>
      </section>
    </div>
  );
}
