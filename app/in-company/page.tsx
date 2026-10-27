import type { Metadata } from "next";

import { PublicPageShell } from "@/components/next-page-shell";
import { InCompanyPage } from "@/features/public/in-company/in-company-page";

export const metadata: Metadata = {
  title: "Treinamento In Company para Órgãos Públicos e Empresas | RH Cursos",
  description:
    "Capacite sua equipe nos desafios da organização. Solicite uma proposta de treinamento com conteúdo, carga horária, modalidade e condições.",
  alternates: { canonical: "/in-company" },
  openGraph: {
    title: "Treinamento In Company para Órgãos Públicos e Empresas | RH Cursos",
    description: "Treinamento definido a partir do tema, do perfil dos participantes e do objetivo da sua organização.",
    url: "/in-company",
    type: "website"
  }
};

export default function Page() {
  return (
    <PublicPageShell>
      <InCompanyPage />
    </PublicPageShell>
  );
}
