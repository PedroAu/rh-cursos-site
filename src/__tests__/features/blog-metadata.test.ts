import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ posts: [] as Record<string, unknown>[] }));
vi.mock("@/lib/supabase/rh-cursos-api", () => ({
  fetchPublicBlogPostsFromSupabaseServer: async () => mocks.posts,
  fetchPublicCatalogFromSupabaseServer: vi.fn(),
  isPublicTestBaselineBuildEnabled: () => false
}));
vi.mock("@/components/page-clients/blog-post-client", () => ({ BlogPostClient: () => null }));

import { generateMetadata } from "../../../app/blog/[slug]/page";

describe("metadados públicos do blog", () => {
  it("usa os dados do artigo quando os campos SEO estão vazios e respeita personalizações", async () => {
    const post = { slug: "artigo", title: "Título", summary: "Resumo", image: "https://example.com/imagem.png", author: "Equipe", date: "2026-01-01", seoTitle: "", seoDescription: "", canonicalUrl: "", ogImageUrl: "" };
    mocks.posts = [post];
    const args = { params: Promise.resolve({ slug: "artigo" }) };
    expect(await generateMetadata(args)).toMatchObject({
      title: "Título | RH Cursos", description: "Resumo", alternates: { canonical: "/blog/artigo" },
      openGraph: { url: "https://www.rhcursos.com.br/blog/artigo/", images: [post.image] }
    });
    mocks.posts = [{ ...post, seoTitle: "Outro", seoDescription: "Personalizada", canonicalUrl: "https://example.com/artigo", ogImageUrl: "https://example.com/og.png" }];
    expect(await generateMetadata(args)).toMatchObject({
      title: "Outro | RH Cursos", description: "Personalizada", alternates: { canonical: "https://example.com/artigo" },
      openGraph: { images: ["https://example.com/og.png"] }
    });
  });
});
