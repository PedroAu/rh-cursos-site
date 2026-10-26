import type { Metadata } from "next";

import { PublicPageShell } from "@/components/next-page-shell";
import { HomePage } from "@/features/public/home/home-page";
import {
  fetchPublicCatalogServerState,
} from "@/lib/supabase/rh-cursos-api";
import { getServerPublicTestBaselineEnabled } from "@/lib/public-test-baseline-server";

export const revalidate = 3600;

const HOME_META_DESCRIPTION =
  "Formação em eSocial, Departamento Pessoal e folha para órgãos públicos e empresas. Conheça cursos, próximas turmas e treinamento para equipes.";

export const metadata: Metadata = {
  title: "Cursos de eSocial, Departamento Pessoal e Folha | RH Cursos",
  description: HOME_META_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Cursos de eSocial, Departamento Pessoal e Folha | RH Cursos",
    description: HOME_META_DESCRIPTION,
    url: "/",
    type: "website"
  }
};

export default async function Page() {
  const usePublicTestBaseline = await getServerPublicTestBaselineEnabled();
  const catalogState = await fetchPublicCatalogServerState(usePublicTestBaseline);

  if (catalogState.status === "unavailable") {
    console.error("Falha ao carregar catálogo público na rota /:", catalogState.error);
    throw catalogState.error;
  }

  return (
    <PublicPageShell
      bootstrapPublicData={false}
      initialData={{
        courses: catalogState.catalog.courses,
        classes: catalogState.catalog.classes,
        instructors: catalogState.catalog.instructors,
        trainingPaths: catalogState.catalog.trainingPaths,
        coursePublicContents: catalogState.catalog.coursePublicContents,
        courseCategories: catalogState.catalog.courseCategories
      }}
    >
      <HomePage />
    </PublicPageShell>
  );
}
