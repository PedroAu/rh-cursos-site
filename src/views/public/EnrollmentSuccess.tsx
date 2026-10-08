"use client";

import { useEffect, useState } from "react";

import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAppStore } from "@/lib/app-store";
import { clearNavigationState, Link, useLocation, useNavigate } from "@/lib/router-compat";
import { formatDate } from "@/lib/utils";
import {
  preEnrollmentReceiptStateSchema,
  type PreEnrollmentReceiptState,
} from "@/lib/validation";

export function EnrollmentSuccessPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { courses, classes } = useAppStore();
  const [receipt] = useState<PreEnrollmentReceiptState | undefined>(() => {
    const parsedNavigationState = preEnrollmentReceiptStateSchema.safeParse(location.state);
    return parsedNavigationState.success ? parsedNavigationState.data : undefined;
  });

  useEffect(() => {
    clearNavigationState();
  }, []);

  if (!receipt) {
    return (
      <section className="page-section">
        <div className="container">
          <EmptyState
            title="Nenhuma pré-inscrição recente"
            description="Envie uma solicitação a partir da página de um curso para receber uma referência."
            actionLabel="Voltar ao catálogo"
            onAction={() => navigate("/cursos")}
          />
        </div>
      </section>
    );
  }

  const course = courses.find((item) => item.id === receipt.courseId);
  const trainingClass = classes.find((item) => item.id === receipt.classId);

  return (
    <section className="page-section">
      <div className="container flex justify-center">
        <Card className="w-full max-w-4xl border-outline-variant p-0">
          <CardContent className="mt-0 space-y-6 p-6 text-center sm:space-y-8 sm:p-8 md:p-10">
            <span className="eyebrow">Pré-inscrição recebida</span>
            <h1 className="text-3xl font-extrabold sm:text-4xl text-tk-brand">
              Sua solicitação está pendente de análise.
            </h1>
            <p className="text-base leading-7 text-tk-ink-muted">
              Registramos seu interesse. A equipe confirmará disponibilidade e próximos passos pelos canais informados.
            </p>

            <div className="grid gap-4 rounded-lg bg-tk-accent-soft/60 p-4 text-left sm:p-6 md:grid-cols-2">
              <div>
                <div className="text-xs uppercase tracking-[0.16em] text-tk-brand/70">Curso</div>
                <div className="mt-2 font-semibold text-foreground">
                  {course?.title ?? "Curso selecionado"}
                </div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-[0.16em] text-tk-brand/70">Turma solicitada</div>
                <div className="mt-2 font-semibold text-foreground">
                  {trainingClass ? formatDate(trainingClass.startDate) : "Turma selecionada"}
                </div>
              </div>
              <div className="md:col-span-2">
                <div className="text-xs uppercase tracking-[0.16em] text-tk-brand/70">Referência</div>
                <div className="mt-2 break-all font-mono text-sm font-semibold text-foreground">
                  {receipt.enrollmentId}
                </div>
                <p className="mt-2 text-xs leading-5 text-tk-ink-muted">
                  Referência retornada pelo serviço após o envio. Ela não confirma vaga nem pagamento.
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild variant="outline">
                <Link to="/cursos">Ver outros cursos</Link>
              </Button>
              <Button asChild variant="ghost">
                <Link to="/falar-com-especialista">Falar com atendimento</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
