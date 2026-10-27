import type { Metadata } from "next";
import { Suspense } from "react";

import { PublicPageShell } from "@/components/next-page-shell";
import { CoursesPage } from "@/features/public/courses/courses-page";
import {
  fetchPublicCatalogServerState,
} from "@/lib/supabase/rh-cursos-api";
import { getServerPublicTestBaselineEnabled } from "@/lib/public-test-baseline-server";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Cursos de eSocial, DP e Folha de Pagamento | RH Cursos",
  description:
    "Encontre cursos de eSocial, Departamento Pessoal, folha e gestão pública. Consulte programas, público e condições de cada edição.",
  alternates: { canonical: "/cursos" },
  openGraph: {
    title: "Cursos de eSocial, DP e Folha de Pagamento | RH Cursos",
    description: "Explore cursos de eSocial, Departamento Pessoal, folha e gestão pública para sua rotina de trabalho.",
    url: "/cursos",
    type: "website"
  }
};

export default async function Page() {
  const usePublicTestBaseline = await getServerPublicTestBaselineEnabled();
  const catalogState = await fetchPublicCatalogServerState(usePublicTestBaseline);

  if (catalogState.status === "unavailable") {
    console.error("Falha ao carregar catálogo público na rota /cursos:", catalogState.error);
    throw catalogState.error;
  }

  return (
    <PublicPageShell
      initialData={{
        courses: catalogState.catalog.courses,
        classes: catalogState.catalog.classes,
        instructors: catalogState.catalog.instructors,
        trainingPaths: catalogState.catalog.trainingPaths,
        coursePublicContents: catalogState.catalog.coursePublicContents,
        courseCategories: catalogState.catalog.courseCategories,
      }}
    >
      <Suspense fallback={null}>
        <CoursesPage />
      </Suspense>
    </PublicPageShell>
  );
}
