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
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Blog: eSocial, Departamento Pessoal e Folha | RH Cursos",
  description:
    "Artigos sobre eSocial, Departamento Pessoal, folha e gestão pública para apoiar o estudo e a consulta na rotina de trabalho.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Blog: eSocial, Departamento Pessoal e Folha | RH Cursos",
    description: "eSocial, Departamento Pessoal e folha: conteúdo para sua rotina de trabalho.",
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
