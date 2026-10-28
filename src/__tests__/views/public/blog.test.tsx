import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, fireEvent, render, screen, waitFor } from "@/__tests__/utils";
import {
  BlogPage,
  compareBlogCuration,
  compareBlogRecency,
  getBlogCategoryPresentation,
  getPublishedBlogCategories,
  resolveRequestedBlogCategory
} from "@/views/public/Blog";
import { mapBlogPost } from "@/lib/supabase/mappers";
import type { BlogPost } from "@/types";

const mocks = vi.hoisted(() => ({
  params: new URLSearchParams(),
  setSearchParams: vi.fn(),
  createLead: vi.fn()
}));

function buildPost(overrides: Partial<BlogPost>): BlogPost {
  return {
    id: overrides.id ?? "post-id",
    title: overrides.title ?? "Título padrão",
    slug: overrides.slug ?? "slug-padrao",
    summary: "Resumo do post.",
    content: "Conteúdo completo.",
    category: overrides.category ?? "Licitações",
    tags: [],
    author: "Autor Teste",
    date: "2026-07-01",
    readingTime: overrides.readingTime ?? "5 min",
    status: "Publicado",
    image: "",
    relatedCourseId: "",
    ...overrides
  };
}

const mockStore = {
  blogPosts: [
    buildPost({
      id: "featured",
      slug: "nova-lei-licitacoes-7-erros-pregoes-2026",
      title: "7 erros que travam pregões em 2026"
    }),
    buildPost({
      id: "trending-1",
      slug: "pesquisa-de-precos-como-montar-uma-que-resiste-ao-tcu",
      title: "Pesquisa de preços: como montar uma que resiste ao TCU",
      category: "Licitações",
      readingTime: "9 min"
    }),
    buildPost({
      id: "trending-2",
      slug: "ripd-quando-deixa-de-ser-opcional",
      title: "RIPD: quando deixa de ser opcional",
      category: "LGPD",
      readingTime: "6 min"
    }),
    buildPost({
      id: "folha-publicado",
      slug: "auditoria-da-folha-em-orgaos-publicos",
      title: "Auditoria da folha em órgãos públicos",
      category: "Folha de Pagamento",
      readingTime: "7 min"
    })
    // "canal-denuncias-que-as-pessoas-realmente-usam" e
    // "gestao-de-riscos-transformando-matriz-em-decisao" ficam de fora de
    // propósito para provar que slugs sem post publicado somem da lista.
  ],
  createLead: mocks.createLead
};

vi.mock("@/lib/router-compat", () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => <a href={to}>{children}</a>,
  useSearchParams: () => [mocks.params, mocks.setSearchParams]
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn()
  }
}));

vi.mock("@/lib/app-store", () => ({
  useAppStore: () => mockStore
}));

beforeEach(() => {
  mocks.params = new URLSearchParams();
  mocks.setSearchParams.mockReset();
  mocks.createLead.mockReset();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("BlogPage 'Em alta esta semana'", () => {
  it("usa apresentação segura para categorias que colidem com propriedades herdadas", () => {
    expect(getBlogCategoryPresentation("constructor")).toEqual({
      glyph: "•",
      tint: "linear-gradient(135deg,var(--tk-brand),color-mix(in srgb,var(--tk-brand) 76%,var(--tk-accent)))"
    });
  });

  it("preserva o alias legado de Compliance sem reclassificar o rótulo editorial", () => {
    expect(resolveRequestedBlogCategory("Compliance", ["Assédio e Compliance"])).toBe("Assédio e Compliance");
    expect(resolveRequestedBlogCategory("Compliance", ["Compliance", "Assédio e Compliance"])).toBe("Compliance");
  });

  it("prioriza destaque e ordem editorial, com data como fallback [Story 17.11]", () => {
    const posts = [
      buildPost({ id: "recent", slug: "recent", date: "2026-10-27T12:00:00Z" }),
      buildPost({ id: "ordered-2", slug: "ordered-2", date: "2026-01-01T00:00:00Z", curationOrder: 2 }),
      buildPost({ id: "ordered-1", slug: "ordered-1", date: "2025-01-01T00:00:00Z", curationOrder: 1 }),
      buildPost({ id: "featured", slug: "featured-curated", date: "2024-01-01T00:00:00Z", featured: true }),
    ];

    expect(posts.sort(compareBlogCuration).map((item) => item.id)).toEqual([
      "featured", "ordered-1", "ordered-2", "recent"
    ]);
  });

  it("ordena publicações sem curadoria pela data mais recente", () => {
    const older = buildPost({ id: "older", slug: "older", date: "2026-01-01T00:00:00Z" });
    const newer = buildPost({ id: "newer", slug: "newer", date: "2026-10-27T12:00:00Z" });

    expect([older, newer].sort(compareBlogCuration).map((item) => item.id)).toEqual(["newer", "older"]);
  });

  it("mantém Publicações recentes por data, sem herdar a curadoria do destaque", () => {
    const olderFeatured = buildPost({
      id: "older-featured", slug: "older-featured", date: "2025-01-01T00:00:00Z", featured: true
    });
    const newer = buildPost({ id: "newer", slug: "newer", date: "2026-10-27T12:00:00Z" });

    expect([olderFeatured, newer].sort(compareBlogRecency).map((item) => item.id)).toEqual(["newer", "older-featured"]);
  });

  it("mantém acessíveis posts publicados além das dez primeiras posições", () => {
    const previousPosts = mockStore.blogPosts;
    mockStore.blogPosts = [
      buildPost({ id: "featured-all", slug: "featured-all", title: "Destaque editorial", featured: true }),
      ...Array.from({ length: 11 }, (_, index) => buildPost({
        id: `curated-${index + 1}`,
        slug: `curated-${index + 1}`,
        title: `Artigo curado ${index + 1}`,
        curationOrder: index + 1,
      })),
    ];

    try {
      render(<BlogPage />);
      expect(screen.getByRole("heading", { name: "Artigo curado 11" })).toBeVisible();
      expect(screen.getByRole("link", { name: /Artigo curado 11/ })).toHaveAttribute("href", "/blog/curated-11");
    } finally {
      mockStore.blogPosts = previousPosts;
    }
  });
  it("preserva Folha de Pagamento recebida do banco", () => {
    const post = mapBlogPost({
      id: "folha-1",
      titulo: "Auditoria da folha",
      slug: "auditoria-da-folha",
      resumo: "Resumo.",
      conteudo: "Conteúdo.",
      categoria: "Folha de Pagamento",
      tags: [],
      autor: "Equipe RH Cursos",
      publicado_em: null,
      tempo_leitura: "5 min",
      status: "Rascunho",
      imagem_url: null,
      curso_id: "course-2026-auditoria-folha",
      created_at: "2026-09-09T00:00:00.000Z",
      updated_at: "2026-09-09T00:00:00.000Z",
      deleted_at: null
    });

    expect(post.category).toBe("Folha de Pagamento");
  });

  it("oferece somente categorias que possuem post publicado [Story 17.9]", () => {
    render(<BlogPage />);

    expect(screen.getByRole("button", { name: "Licitações" })).toBeVisible();
    expect(screen.getByRole("button", { name: "LGPD" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Folha de Pagamento" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "eSocial" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Departamento Pessoal" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Folha de Pagamento" }));

    expect(screen.getByRole("button", { name: "Folha de Pagamento" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("heading", { name: "Auditoria da folha em órgãos públicos" })).toBeVisible();
    expect(screen.queryByRole("heading", { name: "7 erros que travam pregões em 2026" })).not.toBeInTheDocument();
  });

  it("preserva e torna filtrável uma categoria editorial nova [Story 17.9]", () => {
    const posts = [
      buildPost({ category: "Categoria externa", status: "Publicado" }),
      buildPost({ category: "Rascunho externo", status: "Rascunho" })
    ];

    expect(getPublishedBlogCategories(posts)).toEqual(["Categoria externa"]);
  });

  it("mantém a categoria editorial 'Todos' distinta do filtro geral [Story 17.9]", () => {
    const previousPosts = mockStore.blogPosts;
    mockStore.blogPosts = [
      buildPost({ id: "editorial-todos", slug: "editorial-todos", title: "Post da categoria Todos", category: "Todos" }),
      buildPost({ id: "editorial-lgpd", slug: "editorial-lgpd", title: "Post da categoria LGPD", category: "LGPD" })
    ];

    expect(getPublishedBlogCategories(mockStore.blogPosts)).toEqual(["LGPD", "Todos"]);

    const view = render(<BlogPage />);
    try {
      expect(screen.getByRole("button", { name: "Todas as categorias" })).toHaveAttribute("aria-pressed", "true");
      fireEvent.click(screen.getByRole("button", { name: "Todos" }));

      expect(screen.getByRole("button", { name: "Todos" })).toHaveAttribute("aria-pressed", "true");
      expect(screen.getByRole("heading", { name: "Post da categoria Todos" })).toBeVisible();
      expect(screen.queryByRole("heading", { name: "Post da categoria LGPD" })).not.toBeInTheDocument();
    } finally {
      view.unmount();
      mockStore.blogPosts = previousPosts;
    }
  });

  it("filtra pelo nome exato de uma categoria nova sem reclassificá-la [Story 17.9]", () => {
    const previousPosts = mockStore.blogPosts;
    mockStore.blogPosts = [
      buildPost({
        id: "external-category",
        slug: "external-category",
        title: "Conteúdo de categoria externa",
        category: "  Categoria externa  "
      }),
      buildPost({
        id: "known-category",
        slug: "known-category",
        title: "Conteúdo de licitações",
        category: "Licitações"
      })
    ];

    const view = render(<BlogPage />);
    try {
      fireEvent.click(screen.getByRole("button", { name: "Categoria externa" }));

      expect(screen.getByRole("button", { name: "Categoria externa" })).toHaveAttribute("aria-pressed", "true");
      expect(screen.getByRole("heading", { name: "Conteúdo de categoria externa" })).toBeVisible();
      expect(screen.queryByRole("heading", { name: "Conteúdo de licitações" })).not.toBeInTheDocument();
    } finally {
      view.unmount();
      mockStore.blogPosts = previousPosts;
    }
  });

  it("preserva a categoria da URL enquanto os posts ainda carregam [Story 17.9]", () => {
    vi.useFakeTimers();
    const previousPosts = mockStore.blogPosts;
    mocks.params = new URLSearchParams("category=LGPD");
    mockStore.blogPosts = [];

    const view = render(<BlogPage />);
    try {
      act(() => vi.advanceTimersByTime(500));
      expect(mocks.setSearchParams).not.toHaveBeenCalled();

      mockStore.blogPosts = [
        buildPost({ id: "loaded-lgpd", slug: "loaded-lgpd", title: "Post carregado de LGPD", category: "LGPD" })
      ];
      view.rerender(<BlogPage />);

      expect(screen.getByRole("button", { name: "LGPD" })).toHaveAttribute("aria-pressed", "true");
      expect(screen.getByRole("heading", { name: "Post carregado de LGPD" })).toBeVisible();
      expect(mocks.setSearchParams).not.toHaveBeenCalled();
    } finally {
      view.unmount();
      mockStore.blogPosts = previousPosts;
    }
  });

  it("mostra o título real do post de destino, nunca um título hardcoded divergente", () => {
    render(<BlogPage />);

    const trendingLink = screen
      .getAllByRole("link", { name: /Pesquisa de preços: como montar uma que resiste ao TCU/i })
      .find((link) => link.getAttribute("href") === "/blog/pesquisa-de-precos-como-montar-uma-que-resiste-ao-tcu");
    expect(trendingLink).toBeDefined();
    expect(trendingLink).toHaveAttribute(
      "href",
      "/blog/pesquisa-de-precos-como-montar-uma-que-resiste-ao-tcu"
    );

    const ripdLinks = screen.getAllByRole("link", { name: /RIPD: quando deixa de ser opcional/i });
    expect(ripdLinks.some((link) => link.getAttribute("href") === "/blog/ripd-quando-deixa-de-ser-opcional")).toBe(true);
  });

  it("nunca aponta para post inexistente ou não publicado", () => {
    render(<BlogPage />);

    expect(screen.queryByText(/canal-denuncias-que-as-pessoas-realmente-usam/i)).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /Indicadores que a alta gestão realmente acompanha/i })
    ).not.toBeInTheDocument();
  });

  it("adota a busca do histórico sem regravar a URL com o debounce local pendente", () => {
    vi.useFakeTimers();
    mocks.params = new URLSearchParams("q=licitacoes");
    const { rerender } = render(<BlogPage />);
    const input = screen.getByRole("textbox", { name: "Buscar por tema ou palavra-chave" });

    fireEvent.change(input, { target: { value: "digitacao local" } });
    act(() => vi.advanceTimersByTime(200));

    mocks.params = new URLSearchParams("q=historico");
    rerender(<BlogPage />);
    expect(input).toHaveValue("historico");

    act(() => vi.advanceTimersByTime(300));
    expect(mocks.setSearchParams).not.toHaveBeenCalled();
  });

  it("busca títulos sem exigir acentos", () => {
    mocks.params = new URLSearchParams("q=orgaos");
    render(<BlogPage />);

    expect(screen.getByRole("heading", { name: "Auditoria da folha em órgãos públicos" })).toBeInTheDocument();
  });

  it("exige consentimento e registra feedback inline antes de criar o lead editorial", async () => {
    mocks.createLead.mockResolvedValue(undefined);
    render(<BlogPage />);
    fireEvent.change(screen.getByRole("textbox", { name: "Seu nome" }), { target: { value: "Maria" } });
    fireEvent.change(screen.getByRole("textbox", { name: "Seu melhor e-mail" }), { target: { value: "maria@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: /Solicitar recebimento/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(/Autorize o contato/i);
    expect(mocks.createLead).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("checkbox", { name: /Autorizar contato por e-mail/i }));
    fireEvent.click(screen.getByRole("button", { name: /Solicitar recebimento/i }));

    await waitFor(() => expect(mocks.createLead).toHaveBeenCalledWith(expect.objectContaining({ type: "Newsletter" })));
    expect(screen.getByRole("status")).toHaveTextContent(/Solicitação registrada/i);
    expect(screen.queryByText(/4\.200|quinzenal|sem spam/i)).not.toBeInTheDocument();
  });

  it("distingue indisponibilidade editorial de catálogo vazio", async () => {
    const posts = [...mockStore.blogPosts];
    mockStore.blogPosts.splice(0);
    try {
      render(<BlogPage availability="unavailable" />);
      expect(await screen.findByRole("alert")).toHaveTextContent(/Não foi possível carregar/i);
      expect(screen.queryByText("Nenhum artigo publicado")).not.toBeInTheDocument();
    } finally {
      mockStore.blogPosts.push(...posts);
    }
  });
});
