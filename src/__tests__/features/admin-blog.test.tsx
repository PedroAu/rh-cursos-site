import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AdminBlogPage } from "@/features/admin/blog/admin-blog-page";
import { AdminBlogEditor, AdminBlogEditPage } from "@/features/admin/blog/admin-blog-editor";
import type { BlogPost } from "@/types";

const mocks = vi.hoisted(() => ({
  push: vi.fn(), saveBlogDraft: vi.fn(), saveBlogContent: vi.fn(),
  transitionBlogPost: vi.fn(), deleteBlogPost: vi.fn(), blogPosts: [] as BlogPost[]
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.ComponentProps<"a">) => <a href={href} {...props}>{children}</a>
}));
vi.mock("@/lib/contexts/admin-context", () => ({ useAdminStore: () => mocks }));
vi.mock("@/components/blog/blog-rich-text-editor", () => ({
  BlogRichTextEditor: ({ value, onChange, disabled }: { value: string; onChange: (value: string) => void; disabled?: boolean }) => (
    <textarea aria-label="Conteúdo" value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} />
  )
}));

const post: BlogPost = {
  id: "post-1", title: "Rotinas de departamento pessoal", slug: "rotinas-dp",
  summary: "Resumo completo para um artigo de departamento pessoal.", content: "Conteúdo do artigo. ".repeat(12),
  contentFormat: "markdown", category: "Departamento Pessoal", author: "Equipe RH Cursos", tags: [],
  date: "2026-09-14T12:00:00Z", readingTime: "5 min", status: "Rascunho", image: "", relatedCourseId: ""
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.blogPosts = [post, { ...post, id: "post-2", title: "Artigo publicado", status: "Publicado" }];
  mocks.saveBlogDraft.mockResolvedValue("post-1");
});
afterEach(() => vi.useRealTimers());

describe("Gestão do blog em páginas separadas", () => {
  it("mostra apenas o acervo com links próprios de criação e edição", () => {
    render(<AdminBlogPage />);
    fireEvent.click(screen.getByRole("button", { name: "Novo post" }));
    expect(mocks.push).toHaveBeenCalledWith("/admin/blog/novo");
    expect(screen.getByRole("link", { name: `Editar ${post.title}` })).toHaveAttribute("href", "/admin/blog/post-1/editar");
    expect(screen.queryByLabelText("Conteúdo")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Salvar" })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Status"), { target: { value: "Publicado" } });
    expect(screen.queryByRole("link", { name: post.title })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Artigo publicado" })).toBeVisible();
  });

  it("abre o artigo sem exibir acervo nem salvá-lo automaticamente", async () => {
    vi.useFakeTimers();
    render(<AdminBlogEditPage postId={post.id} />);
    expect(screen.getByLabelText("Título")).toHaveValue(post.title);
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    await act(async () => { await vi.advanceTimersByTimeAsync(1600); });
    expect(mocks.saveBlogDraft).not.toHaveBeenCalled();
  });

  it("oferece padrões de SEO e preserva personalizações ao salvar", async () => {
    render(<AdminBlogEditor initialPost={post} />);
    expect(screen.getByLabelText("Título SEO")).toHaveAttribute("placeholder", post.title);
    expect(screen.getByLabelText("Descrição SEO")).toHaveAttribute("placeholder", post.summary);
    expect(screen.getByLabelText(/^URL canônica/)).toHaveValue("");
    fireEvent.change(screen.getByLabelText("Título SEO"), { target: { value: "Título personalizado" } });
    fireEvent.change(screen.getByLabelText(/^URL canônica/), { target: { value: "  https://example.com/artigo  " } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(mocks.saveBlogDraft).toHaveBeenCalledWith(expect.objectContaining({
      seoTitle: "Título personalizado", canonicalUrl: "https://example.com/artigo", seoDescription: ""
    }), { silent: false }));
  });

  it("salva as alterações antes de voltar ao acervo", async () => {
    let resolveSave!: (id: string) => void;
    mocks.saveBlogDraft.mockReturnValueOnce(new Promise<string>((resolve) => { resolveSave = resolve; }));
    render(<AdminBlogEditor initialPost={post} />);
    fireEvent.change(screen.getByLabelText("Título"), { target: { value: "Título revisado" } });
    fireEvent.click(screen.getByRole("button", { name: "Voltar ao acervo" }));
    expect(mocks.push).not.toHaveBeenCalled();
    expect(mocks.saveBlogDraft).toHaveBeenCalledWith(expect.objectContaining({ id: post.id, title: "Título revisado" }), { silent: true });
    await act(async () => { resolveSave(post.id); });
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/admin/blog"));
  });

  it("preserva a edição quando o salvamento falha ao sair", async () => {
    mocks.saveBlogDraft.mockRejectedValueOnce(new Error("Falha de conexão"));
    render(<AdminBlogEditor initialPost={post} />);
    fireEvent.change(screen.getByLabelText("Título"), { target: { value: "Título pendente" } });
    fireEvent.click(screen.getByRole("button", { name: "Voltar ao acervo" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Falha de conexão"));
    expect(mocks.push).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Título")).toHaveValue("Título pendente");
  });

  it("repete manualmente um autosave falho com o mesmo ID idempotente", async () => {
    vi.useFakeTimers();
    mocks.saveBlogDraft
      .mockRejectedValueOnce(new Error("Falha transitória"))
      .mockImplementationOnce(async (draft: Partial<BlogPost>) => draft.id);

    render(<AdminBlogEditor />);
    fireEvent.change(screen.getByLabelText("Título"), { target: { value: "Novo rascunho idempotente" } });

    await act(async () => { await vi.advanceTimersByTimeAsync(1600); });
    expect(mocks.saveBlogDraft).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível salvar automaticamente");

    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await act(async () => { await Promise.resolve(); });

    expect(mocks.saveBlogDraft).toHaveBeenCalledTimes(2);
    const firstId = mocks.saveBlogDraft.mock.calls[0]?.[0]?.id;
    const secondId = mocks.saveBlogDraft.mock.calls[1]?.[0]?.id;
    expect(firstId).toMatch(/^post-[0-9a-f-]{36}$/);
    expect(secondId).toBe(firstId);
    expect(mocks.push).toHaveBeenCalledWith(`/admin/blog/${firstId}/editar`);
  });

  it("retorna ao acervo sem criar um artigo vazio", () => {
    render(<AdminBlogEditor />);
    fireEvent.click(screen.getByRole("button", { name: "Voltar ao acervo" }));
    expect(mocks.push).toHaveBeenCalledWith("/admin/blog");
    expect(mocks.saveBlogDraft).not.toHaveBeenCalled();
  });

  it("mostra retorno ao acervo quando o artigo não existe", () => {
    render(<AdminBlogEditPage postId="ausente" />);
    expect(screen.getByText("Artigo não encontrado")).toBeVisible();
    expect(screen.getByRole("link", { name: "Voltar ao acervo" })).toHaveAttribute("href", "/admin/blog");
    expect(screen.queryByLabelText("Título")).not.toBeInTheDocument();
  });

  it("usa o conteúdo visual salvo na mesma prévia da publicação", () => {
    render(<AdminBlogEditor initialPost={post} />);
    const content = screen.getByLabelText("Conteúdo") as HTMLTextAreaElement;
    fireEvent.change(content, { target: { value: "**Trecho importante**" } });

    fireEvent.click(screen.getByRole("button", { name: "Pré-visualizar" }));
    expect(screen.getByText("Trecho importante").tagName).toBe("STRONG");
  });

  it("preserva posts legados em texto simples sem interpretar Markdown", () => {
    const plainPost = { ...post, contentFormat: "plain" as const, content: "**texto literal**\n# título literal" };
    render(<AdminBlogEditor initialPost={plainPost} />);
    const content = screen.getAllByRole("textbox").find((element) => (element as HTMLTextAreaElement).value.includes("texto literal")) as HTMLTextAreaElement | undefined;
    expect(content).toBeDefined();
    if (!content) return;
    expect(content).toHaveValue("**texto literal**\n# título literal");
    expect(screen.queryByRole("button", { name: "Negrito" })).not.toBeInTheDocument();

    window.confirm = vi.fn().mockReturnValue(true);
    fireEvent.click(screen.getByRole("button", { name: "Converter para editor visual" }));
    expect(screen.queryByDisplayValue("**texto literal**\n# título literal")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Conteúdo")).toHaveValue("\\*\\*texto literal\\*\\*\n\\# título literal");
  });

  it("salva destaque e ordem de curadoria no mesmo fluxo editorial [Story 17.11]", async () => {
    render(<AdminBlogEditor initialPost={post} />);

    fireEvent.click(screen.getByRole("checkbox", { name: "Destacar este artigo no blog" }));
    fireEvent.change(screen.getByRole("spinbutton", { name: /Ordem de curadoria/ }), { target: { value: "2" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => expect(mocks.saveBlogDraft).toHaveBeenCalledWith(
      expect.objectContaining({ id: post.id, featured: true, curationOrder: 2 }),
      { silent: false }
    ));
  });

  it("bloqueia ordem de curadoria inválida antes da persistência", async () => {
    render(<AdminBlogEditor initialPost={post} />);

    fireEvent.change(screen.getByRole("spinbutton", { name: /Ordem de curadoria/ }), { target: { value: "1000" } });
    expect(screen.getByText("Use um número inteiro entre 1 e 999.")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Use um número inteiro entre 1 e 999."));
    expect(mocks.saveBlogDraft).not.toHaveBeenCalled();
  });
});
