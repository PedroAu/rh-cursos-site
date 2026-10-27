import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, fireEvent, render, screen, waitFor } from "@/__tests__/utils";
import { BlogPage, compareBlogCuration, compareBlogRecency } from "@/views/public/Blog";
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

  it("oferece as categorias editoriais prioritárias", () => {
    render(<BlogPage />);

    expect(screen.getByRole("button", { name: "eSocial" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Folha de Pagamento" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Departamento Pessoal" })).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Folha de Pagamento" }));

    expect(screen.getByRole("button", { name: "Folha de Pagamento" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("heading", { name: "Auditoria da folha em órgãos públicos" })).toBeVisible();
    expect(screen.queryByRole("heading", { name: "7 erros que travam pregões em 2026" })).not.toBeInTheDocument();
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
