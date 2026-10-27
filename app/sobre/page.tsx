import type { Metadata } from "next";

import { PublicPageShell } from "@/components/next-page-shell";
import { AboutPage } from "@/features/public/about/about-page";
import {
  fetchPublicCatalogServerState,
} from "@/lib/supabase/rh-cursos-api";
import { getServerPublicTestBaselineEnabled } from "@/lib/public-test-baseline-server";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Quem Somos: Formação desde 2007 | RH Cursos",
  description:
    "Conheça a RH Cursos & Soluções, fundada em 2007 em Brasília-DF. Cursos, treinamento para equipes e consultoria com foco em eSocial, DP e folha.",
  alternates: { canonical: "/sobre" },
  openGraph: {
    title: "Quem Somos | RH Cursos & Soluções",
    description: "Desde 2007, formação para o trabalho de órgãos públicos e empresas, com foco em eSocial, DP e folha.",
    url: "/sobre",
    type: "website"
  }
};

export default async function Page() {
  const usePublicTestBaseline = await getServerPublicTestBaselineEnabled();
  const catalogState = await fetchPublicCatalogServerState(usePublicTestBaseline);

  if (catalogState.status === "unavailable") {
    console.error("Falha ao carregar catálogo público na rota /sobre:", catalogState.error);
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
        courseCategories: catalogState.catalog.courseCategories
      }}
    >
      <AboutPage />
    </PublicPageShell>
  );
}
