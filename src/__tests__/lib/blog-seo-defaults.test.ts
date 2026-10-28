import { describe, expect, it } from "vitest";

import { blogPostToUpsert } from "../../../supabase/functions/_shared/admin-mappers";

describe("SEO do blog ao salvar", () => {
  it("armazena campos vazios como null e preserva valores personalizados", () => {
    expect(blogPostToUpsert({ seoTitle: "  ", seoDescription: "", canonicalUrl: "", ogImageUrl: null }))
      .toMatchObject({ seo_titulo: null, seo_descricao: null, canonical_url: null, og_image_url: null });
    expect(blogPostToUpsert({ seoTitle: "  Título  ", seoDescription: "  Descrição  ", canonicalUrl: "https://example.com/" }))
      .toMatchObject({ seo_titulo: "Título", seo_descricao: "Descrição", canonical_url: "https://example.com/" });
  });
});
