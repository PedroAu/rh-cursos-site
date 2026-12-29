import type { Metadata } from "next";

import { DepartmentPersonnelZeroCampaignShell } from "@/features/public/landing-pages/departamento-pessoal-do-zero/department-personnel-zero-campaign-shell";
import { DepartmentPersonnelZeroLandingPage } from "@/features/public/landing-pages/departamento-pessoal-do-zero/department-personnel-zero-landing-page";
import {
  DP_ZERO_COURSE_NAME,
  DP_ZERO_LANDING_PATH,
  departmentPersonnelZeroStructuredData
} from "@/features/public/landing-pages/departamento-pessoal-do-zero/content";

export const metadata: Metadata = {
  title: DP_ZERO_COURSE_NAME,
  description: "Aprenda as rotinas de Departamento Pessoal em 40 horas, com prática simulada e miniportfólio. Turmas online e presenciais em Brasília em 2027.",
  alternates: { canonical: DP_ZERO_LANDING_PATH },
  openGraph: {
    title: DP_ZERO_COURSE_NAME,
    description: "Aprenda rotinas de admissão, folha, férias e rescisão com exercícios e simulações para preparar sua entrada no Departamento Pessoal.",
    url: DP_ZERO_LANDING_PATH,
    type: "website",
    images: [
      {
        url: "/images/courses/departamento-pessoal-do-zero-key-visual.png",
        width: 1080,
        height: 1920,
        alt: "Duas pessoas estudando juntas em uma mesa de trabalho"
      }
    ]
  }
};

export default function Page() {
  const structuredData = JSON.stringify(Object.values(departmentPersonnelZeroStructuredData)).replace(/</g, "\\u003c");

  return (
    <DepartmentPersonnelZeroCampaignShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />
      <DepartmentPersonnelZeroLandingPage />
    </DepartmentPersonnelZeroCampaignShell>
  );
}
