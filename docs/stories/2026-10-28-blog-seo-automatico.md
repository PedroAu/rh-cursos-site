# Story: SEO automático e editável no blog

## Status

Ready for Review

## Objetivo e critérios de aceite

- [x] Usar título, resumo, URL do artigo e imagem como padrões de SEO quando os campos estiverem vazios, preservando personalizações.
- [x] Aceitar campos opcionais de SEO nulos e normalizar campos vazios para que não impeçam o salvamento.
- [x] Informar no editor como personalizar a URL canônica e manter os campos editáveis.
- [x] Verificar os caminhos de edição e metadados e registrar os resultados.

## Arquivos

- `src/features/admin/blog/admin-blog-editor.tsx`
- `src/__tests__/features/admin-blog.test.tsx`
- `src/__tests__/lib/blog-seo-defaults.test.ts`
- `src/__tests__/features/blog-metadata.test.ts`
- `app/blog/[slug]/page.tsx`
- `supabase/functions/_shared/admin-validation.ts`
- `supabase/functions/_shared/admin-mappers.ts`

## Verificação e limites

Na base de produção, o artigo aberto apresentava `canonicalUrl: URL canônica inválida` com um slug isolado no campo. Após limpar o campo, o rascunho foi salvo e o banco confirmou `canonical_url` nula e status `Rascunho`. Não houve publicação ou agendamento. Os testes focados exercitam editor e metadados com mocks e não comprovam por si só transições editoriais em produção.

Na base atualizada de `origin/main`, passaram 14 testes focados, os 1.347 testes unitários, `npm run lint` e `npm run typecheck`.
