import type { Metadata } from "next";

import { PublicPageShell } from "@/components/next-page-shell";
import { SpecialistContactPage } from "@/features/public/specialist/specialist-page";

export const metadata: Metadata = {
  title: "Fale com um Especialista | RH Cursos",
  description: "Conte sua demanda para orientar o atendimento inicial sobre cursos, treinamento para equipes ou consultoria da RH Cursos.",
  alternates: { canonical: "/falar-com-especialista" }
};

export default function Page() {
  return (
    <PublicPageShell>
      <SpecialistContactPage />
    </PublicPageShell>
  );
}
