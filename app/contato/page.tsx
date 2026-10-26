import type { Metadata } from "next";

import { PublicPageShell } from "@/components/next-page-shell";
import { ContactPage } from "@/features/public/contact/contact-page";

export const metadata: Metadata = {
  title: "Contato | RH Cursos & Soluções",
  description: "Tire dúvidas sobre cursos, inscrições ou treinamento para sua equipe. Fale com a RH Cursos pelo formulário ou pelos canais de atendimento.",
  alternates: { canonical: "/contato" }
};

export default function Page() {
  return (
    <PublicPageShell>
      <ContactPage />
    </PublicPageShell>
  );
}
