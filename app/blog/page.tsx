import type { Metadata } from "next";
import { Suspense } from "react";

import { PublicPageShell } from "@/components/next-page-shell";
import { BlogPage } from "@/features/public/blog/blog-page";
import {
  fetchPublicBlogPostsFromSupabaseServer,
} from "@/lib/supabase/rh-cursos-api";
import { getServerPublicTestBaselineEnabled } from "@/lib/public-test-baseline-server";
import type { BlogPost } from "@/types";

// Mantém artigos e metadados atualizados sem retirar a página do ISR.
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Blog RH Cursos — eSocial, Departamento Pessoal, Licitações e Gestão Pública",
  description:
    "Artigos sobre eSocial, Departamento Pessoal, licitações, gestão pública, LGPD e compliance.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Blog RH Cursos — eSocial, Departamento Pessoal, Licitações e Gestão Pública",
    description: "Conteúdos sobre RH, licitações, gestão pública, LGPD e compliance.",
    url: "/blog",
    type: "website"
  }
};

export default async function Page() {
  const usePublicTestBaseline = await getServerPublicTestBaselineEnabled();
  let blogPosts: BlogPost[] | undefined;
  let availability: "available" | "unavailable" = "available";

  try {
    blogPosts = (await fetchPublicBlogPostsFromSupabaseServer(usePublicTestBaseline)) ?? undefined;
  } catch {
    availability = "unavailable";
  }

  return (
    <PublicPageShell initialData={{ blogPosts: blogPosts ?? undefined }}>
      <Suspense fallback={null}>
        <BlogPage availability={availability} />
      </Suspense>
    </PublicPageShell>
  );
}
