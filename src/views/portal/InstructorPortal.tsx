"use client";

import { AlertCircle, RotateCcw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import type { InstructorPortalData } from "@/lib/supabase/portal-data";
import type { PortalServerState } from "@/lib/supabase/portal-server";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(value));
}

type InstructorPortalProps = {
  initialData?: InstructorPortalData;
  initialError?: string;
  state?: PortalServerState<InstructorPortalData>;
};

export function InstructorPortal({ initialData, initialError, state }: InstructorPortalProps) {
  const resolvedState = state ?? (initialData ? { status: "ready" as const, data: initialData } : { status: "unavailable" as const });

  if (resolvedState.status === "session-expired") {
    return (
      <div role="alert" className="rounded-tk-card border border-[color:var(--rh-v3-warning)] bg-tk-surface px-5 py-4 text-sm text-tk-ink">
        <p className="font-semibold">Sua sessão expirou</p>
        <p className="mt-1 text-tk-ink-muted">Entre novamente para consultar suas turmas.</p>
        <Button asChild className="mt-4"><a href="/login?status=required&next=/instrutor">Entrar novamente</a></Button>
      </div>
    );
  }

  if (resolvedState.status === "unavailable") {
    const message = initialError ?? "Não foi possível carregar o portal do instrutor.";
    return (
      <div role="alert" className="rounded-tk-card border border-[color:var(--rh-v3-warning)] bg-tk-surface px-5 py-4 text-sm text-tk-ink">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[color:var(--rh-v3-warning)]" aria-hidden="true" />
          <div>
            <p className="font-semibold">Portal do instrutor indisponível</p>
            <p className="mt-1 text-tk-ink-muted">{message}</p>
            <Button asChild variant="outline" className="mt-4">
              <a href="/instrutor">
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
        <h1 className="text-3xl font-bold text-tk-ink">Portal do instrutor</h1>
        <p className="text-tk-ink-muted">Consulte as turmas atribuídas e os alunos vinculados a elas.</p>
      </header>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3" aria-label="Resumo do instrutor">
        <Card>
          <p className="text-sm text-tk-ink-muted">Instrutor</p>
          <h2 className="mt-1.5 text-xl font-semibold text-tk-ink">{data.profile.name}</h2>
          <p className="mt-2 break-words text-tk-ink">{data.profile.email || "E-mail não informado"}</p>
          <p className="text-tk-ink">{data.profile.phone || "Telefone não informado"}</p>
        </Card>
        <Card>
          <p className="text-sm text-tk-ink-muted">Especialidade</p>
          <h2 className="mt-1.5 text-lg font-semibold text-tk-ink">{data.profile.specialty || "Não informada"}</h2>
          <p className="mt-2 text-tk-ink">{data.profile.bio || "Biografia não informada."}</p>
        </Card>
        <Card>
          <p className="text-sm text-tk-ink-muted">Turmas atribuídas</p>
          <p className="mt-1.5 text-2xl font-bold text-tk-ink">{data.classes.length}</p>
          <p className="mt-2 text-tk-ink">Somente turmas associadas ao seu vínculo autenticado.</p>
        </Card>
      </section>

      <section id="turmas" aria-labelledby="instructor-classes-heading" tabIndex={-1} className="scroll-mt-24">
        <Card>
          <div className="mb-4">
            <h2 id="instructor-classes-heading" className="text-xl font-semibold text-tk-ink">Turmas atribuídas</h2>
            <p className="text-tk-ink-muted">Consulte o contexto das turmas e os vínculos disponíveis.</p>
          </div>

          {data.classes.length === 0 ? (
            <div className="rounded-tk-card bg-tk-surface-2 p-8 text-center">
              <p className="font-semibold text-tk-ink">Nenhuma turma vinculada</p>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-tk-ink-muted">
                Sua conta ainda não possui turmas atribuídas.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {data.classes.map((trainingClass) => (
                <Card key={trainingClass.id}>
                  <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-tk-ink">{trainingClass.course?.title ?? "Curso indisponível"}</h3>
                      <p className="text-tk-ink-muted">
                        {formatDate(trainingClass.startDate)} • {trainingClass.modality}
                        {trainingClass.location ? ` • ${trainingClass.location}` : ""}
                      </p>
                    </div>
                    <Badge variant="muted">{trainingClass.status}</Badge>
                  </div>

                  <p className="mb-3 text-tk-ink">
                    Vagas preenchidas: {trainingClass.filledSeats} / {trainingClass.totalSeats}
                  </p>

                  {trainingClass.students.length === 0 ? (
                    <p className="rounded-tk-card bg-tk-surface-2 px-4 py-5 text-sm text-tk-ink-muted">
                      Nenhum aluno vinculado a esta turma.
                    </p>
                  ) : (
                    <Table className="min-w-[640px]" scrollLabel={`Alunos de ${trainingClass.course?.title ?? "curso indisponível"}`}>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Aluno</TableHead>
                          <TableHead>Organização</TableHead>
                          <TableHead>Status da inscrição</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {trainingClass.students.map((student) => (
                          <TableRow key={student.enrollmentId}>
                            <TableCell>
                              <div className="flex flex-col gap-0.5">
                                <span>{student.name}</span>
                                <span className="break-all text-sm text-tk-ink-muted">{student.email}</span>
                              </div>
                            </TableCell>
                            <TableCell>{student.organization || "Não informada"}</TableCell>
                            <TableCell><Badge variant="muted">{student.status}</Badge></TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </Card>
              ))}
            </div>
          )}
        </Card>
      </section>

      <section id="alunos" aria-labelledby="instructor-students-heading" tabIndex={-1} className="scroll-mt-24">
        <h2 id="instructor-students-heading" className="sr-only">Alunos associados às turmas</h2>
      </section>
    </div>
  );
}
