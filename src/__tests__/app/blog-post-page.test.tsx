import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  fetchBlogPosts: vi.fn(),
  fetchCatalog: vi.fn(),
  notFound: vi.fn()
}));

vi.mock("next/navigation", () => ({ notFound: mocks.notFound }));
vi.mock("@/components/page-clients/blog-post-client", () => ({
  BlogPostClient: ({ initialData }: { initialData: { blogPosts: Array<{ title: string }> } }) => (
    <div data-testid="blog-post-client">{initialData.blogPosts[0]?.title}</div>
  )
}));
vi.mock("@/lib/public-test-baseline", () => ({ publicTestBaselineBlogPosts: [] }));
vi.mock("@/lib/seo", () => ({ SITE_URL: "https://www.rhcursos.com.br" }));
vi.mock("@/lib/supabase/rh-cursos-api", () => ({
  fetchPublicBlogPostsFromSupabaseServer: mocks.fetchBlogPosts,
  fetchPublicCatalogFromSupabaseServer: mocks.fetchCatalog,
  isPublicTestBaselineBuildEnabled: () => false
}));

import BlogPostPage, {
  generateMetadata,
  revalidate
} from "../../../app/blog/[slug]/page";

const post = {
  id: "post-1",
  slug: "artigo-atualizado",
  title: "Artigo atualizado",
  summary: "Resumo público atualizado.",
  content: "Conteúdo atualizado.",
  contentFormat: "markdown",
  category: "Gestão",
  author: "Equipe RH Cursos",
  tags: [],
  date: "2026-09-29T12:00:00.000Z",
  readingTime: "4 min",
  status: "Publicado",
  image: "https://cdn.example.test/post.webp",
  relatedCourseId: "",
  seoTitle: "SEO atualizado",
  seoDescription: "Descrição SEO atualizada.",
  canonicalUrl: "https://www.rhcursos.com.br/blog/artigo-atualizado/",
  ogImageUrl: "https://cdn.example.test/post-og.webp"
};

describe("public blog article cache contract", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.fetchBlogPosts.mockResolvedValue([post]);
    mocks.fetchCatalog.mockResolvedValue({ courses: [] });
  });

  it("regenerates article output within the documented five-minute window", () => {
    expect(revalidate).toBe(300);
  });

  it("builds metadata from the same current server-side article", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: post.slug })
    });

    expect(metadata).toMatchObject({
      title: "SEO atualizado | RH Cursos",
      description: "Descrição SEO atualizada.",
      alternates: { canonical: post.canonicalUrl },
      openGraph: {
        title: "SEO atualizado | RH Cursos",
        description: "Descrição SEO atualizada.",
        url: post.canonicalUrl,
        images: [post.ogImageUrl]
      }
    });
  });

  it("server-renders the current article DTO and matching JSON-LD", async () => {
    const view = await BlogPostPage({ params: Promise.resolve({ slug: post.slug }) });
    const { container } = render(view);

    expect(screen.getByTestId("blog-post-client")).toHaveTextContent("Artigo atualizado");
    const jsonLd = container.querySelector('script[type="application/ld+json"]');
    expect(jsonLd?.textContent).toContain('"headline":"Artigo atualizado"');
    expect(jsonLd?.textContent).toContain(`"mainEntityOfPage":"https://www.rhcursos.com.br/blog/${post.slug}/"`);
  });

  it("returns not found after an article is archived instead of exposing stale public metadata", async () => {
    const notFoundError = new Error("NEXT_NOT_FOUND");
    mocks.fetchBlogPosts.mockResolvedValue([]);
    mocks.notFound.mockImplementation(() => {
      throw notFoundError;
    });

    await expect(generateMetadata({
      params: Promise.resolve({ slug: post.slug }),
    })).resolves.toEqual({ title: "Post não encontrado | RH Cursos" });
    await expect(BlogPostPage({
      params: Promise.resolve({ slug: post.slug }),
    })).rejects.toBe(notFoundError);
    expect(mocks.notFound).toHaveBeenCalledOnce();
  });
});
