import type { Metadata } from "next";

import { PublicPageShell } from "@/components/next-page-shell";
import { SpecialistContactPage } from "@/features/public/specialist/specialist-page";

export const metadata: Metadata = {
  title: "Consultoria em eSocial, DP e Folha | RH Cursos",
  description:
    "Apoio técnico em eSocial, Departamento Pessoal e folha para órgãos públicos e empresas. Apresente sua demanda para avaliar o escopo de atendimento.",
  alternates: { canonical: "/consultoria" },
  openGraph: {
    title: "Consultoria em eSocial, DP e Folha | RH Cursos",
    description: "Apresente a situação da sua equipe para orientar a avaliação da demanda e a definição do escopo de consultoria.",
    url: "/consultoria",
    type: "website"
  }
};

export default function Page() {
  return (
    <PublicPageShell>
      <SpecialistContactPage leadOrigin="Consultoria" />
    </PublicPageShell>
  );
}
