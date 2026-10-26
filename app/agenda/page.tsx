import type { Metadata } from "next";
import { Suspense } from "react";

import { PublicPageShell } from "@/components/next-page-shell";
import { AgendaPage } from "@/features/public/agenda/agenda-page";
import { buildAgendaEventJsonLd } from "@/lib/seo";
import {
  fetchPublicCatalogServerState,
} from "@/lib/supabase/rh-cursos-api";
import { getServerPublicTestBaselineEnabled } from "@/lib/public-test-baseline-server";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Próximas Turmas: Agenda de Cursos | RH Cursos",
  description:
    "Compare datas, modalidades e locais das próximas turmas da RH Cursos. Planeje sua participação em cursos de eSocial, DP, folha e outros temas.",
  alternates: { canonical: "/agenda" },
  openGraph: {
    title: "Próximas Turmas: Agenda de Cursos | RH Cursos",
    description: "Compare datas, modalidades e locais para escolher sua próxima turma da RH Cursos.",
    url: "/agenda",
    type: "website"
  }
};

export default async function Page() {
  const usePublicTestBaseline = await getServerPublicTestBaselineEnabled();
  const catalogState = await fetchPublicCatalogServerState(usePublicTestBaseline);

  if (catalogState.status === "unavailable") {
    console.error("Falha ao carregar catálogo público na rota /agenda:", catalogState.error);
    throw catalogState.error;
  }

  const agendaEvents = buildAgendaEventJsonLd(catalogState.catalog.courses, catalogState.catalog.classes);

  return (
    <>
      {agendaEvents.length ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(agendaEvents).replace(/</g, "\\u003c") }}
        />
      ) : null}
      <PublicPageShell
        initialData={{
          courses: catalogState.catalog.courses,
          classes: catalogState.catalog.classes,
          instructors: catalogState.catalog.instructors,
          trainingPaths: catalogState.catalog.trainingPaths,
          coursePublicContents: catalogState.catalog.coursePublicContents,
          courseCategories: catalogState.catalog.courseCategories
        }}
      >
        <Suspense fallback={null}>
          <AgendaPage />
        </Suspense>
      </PublicPageShell>
    </>
  );
}
