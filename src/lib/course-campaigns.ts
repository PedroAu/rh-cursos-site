import { DP_ZERO_CLASSES_PATH, DP_ZERO_SLUG } from "@/features/public/landing-pages/departamento-pessoal-do-zero/content";

/**
 * Cursos com página de vendas própria. Neles, a inscrição não passa pela
 * pré-inscrição do catálogo: o visitante escolhe a turma na página de vendas.
 */
const campaignClassesPathBySlug: Readonly<Record<string, string>> = {
  [DP_ZERO_SLUG]: DP_ZERO_CLASSES_PATH
};

export function getCampaignClassesPath(slug: string | undefined): string | null {
  return (slug && campaignClassesPathBySlug[slug]) || null;
}
