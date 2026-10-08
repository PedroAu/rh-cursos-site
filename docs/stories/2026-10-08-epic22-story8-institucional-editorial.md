---
status: Ready for Review
epic: 22
story: "22.8"
title: "Institucional e editorial na identidade RH"
---

# Story 22.8 — Institucional e editorial na identidade RH

## Status

**Ready for Review — implementação e G2 concluídos localmente; publicação não executada.**

## Executor Assignment

```yaml
executor: "@dev"
quality_gate: "@qa"
quality_gate_tools:
  - testes de conteúdo, busca, sanitização e slug
  - validação SEO/JSON-LD, Axe e visual
  - lint, typecheck, unit e build
```

**Apoio:** `@ux-design-expert` para legibilidade editorial e `@architect` para SSR/SEO/sanitização.

## Story

**Como** visitante que quer conhecer a RH Cursos e aprender com seus conteúdos,
**quero** páginas institucionais e editoriais consistentes e legíveis,
**para** avaliar a empresa e consumir artigos reais com links, autoria e metadados corretos.

## Contexto e valor

Esta story cobre `/sobre`, `/blog` e `/blog/[slug]`. Ela adapta identidade, hierarquia e leitura sem alterar o CMS/admin, o formato de conteúdo nem publicar artigos. O artigo continua sanitizado e um slug inexistente continua falhando de forma correta.

## Dependências e fontes

- **Bloqueante:** Story 22.3 concluída.
- Contratos das três rotas e V1/V2/V6: [`docs/design-system/matriz-superficies-identidade-rh.md`](../design-system/matriz-superficies-identidade-rh.md).
- Marca/conteúdo real e matriz de controles: [`docs/design-system/decisoes-e-equivalencia-identidade-rh.md`](../design-system/decisoes-e-equivalencia-identidade-rh.md).
- Tipografia/padrões/a11y: [`docs/design-system/DESIGN.md`](../design-system/DESIGN.md).
- SEO/sanitização/gates: [`docs/architecture/plano-implementacao-identidade-rh-2026-10.md`](../architecture/plano-implementacao-identidade-rh-2026-10.md).

## Acceptance Criteria

1. **Institucional fiel e factual**
   - `/sobre` preserva conteúdo, links e dados institucionais atuais, usando nome público e marca definidos no G0.
   - Ilustração, números, depoimentos, clientes e equipe não são apresentados como fatos sem fonte operacional/autorizada.
   - Seções extensas mantêm hierarquia, leitura e CTA válidos.

2. **Listagem editorial equivalente**
   - `/blog` mantém somente artigos publicados, destaque quando existente, busca/filtro/limpeza, contagem e newsletter conforme contratos atuais.
   - Loading, vazio, sem resultado, erro e ausência de destaque são tratados sem post fictício.
   - Cards preservam título, resumo, categoria, autor/data disponíveis, slug e link correto.

3. **Artigo seguro e completo**
   - `/blog/[slug]` renderiza o formato de conteúdo atual via componente sanitizado; links, headings, listas e rich text permanecem válidos.
   - Slug inexistente ou artigo não publicado segue o tratamento de not-found/indisponível vigente.
   - Conteúdo externo não injeta script/markup inseguro nem quebra o shell.

4. **SEO e compartilhamento**
   - Title, description, canonical, Open Graph e JSON-LD existentes são preservados/derivados do conteúdo real.
   - Slugs, sitemap/robots e indexabilidade não mudam; post indisponível não é convertido em página indexável falsa.
   - Imagens editoriais têm dimensões, `sizes`, alt e fallback adequados.

5. **Identidade, leitura e a11y**
   - As três superfícies usam shell/tokens/padrões v3, com largura de leitura, tipografia e ritmo adequados.
   - Busca/newsletter têm labels, validação e sucesso real; links são discerníveis além da cor.
   - 375/768/1440 px, zoom 200%, teclado, contraste, reduced motion e Axe A/AA passam com revisão humana.

6. **Qualidade e limites**
   - Units de blog/conteúdo/SEO e jornadas allowlisted cobrem publicado/não publicado, slug, sanitização, busca e estados.
   - Não há alteração no editor admin, API, schema, RLS, status, publicação, conteúdo de produção ou formato persistido.
   - Nenhum arquivo/teste/captura da LP protegida é acessado; snapshots só mudam após revisão do diff.

## Tasks / Subtasks

- [x] **1. Mapear conteúdo, origem e SEO** (AC: 1, 2, 3, 4)
  - [x] Inventariar blocos institucionais e campos/estados editoriais reais.
  - [x] Confirmar sanitização, publicado/not-found, metadata, canonical e JSON-LD.
- [x] **2. Migrar institucional e listagem** (AC: 1, 2, 5)
  - [x] Aplicar componentes v3 sem alterar fatos, filtros, newsletter ou links.
  - [x] Cobrir vazio/erro/conteúdo extremo e mídia autorizada.
- [x] **3. Migrar artigo** (AC: 3, 4, 5)
  - [x] Preservar o renderer/sanitização e adaptar a composição de leitura.
  - [x] Tratar slug inválido, links, rich text e imagens.
- [x] **4. Executar G2** (AC: 4, 5, 6)
  - [x] Rodar units/SEO/jornadas allowlisted, Axe e revisão visual.
  - [x] Verificar responsive/zoom, build, budgets e escopo protegido.

## Dev Notes

### Regras técnicas extraídas das fontes

- `BlogContent` mantém o formato/sanitização; não substituir por `dangerouslySetInnerHTML` sem o contrato vigente.
- Apenas status `Publicado` entra na listagem pública.
- Newsletter/sucesso seguem persistência atual; redesign não cria assinatura fictícia.
- A story não toca editores `/admin/blog/novo` ou `/admin/blog/[id]/editar`.

### Project Structure Notes

- Rotas App Router tratam metadata/slug; features/views públicas compõem apresentação.
- `blog-post-client.tsx` preserva o boundary e o pathname; `BlogPost.tsx` preserva renderer e links.

## Testing

1. **Unitário:** listagem publicada, busca/limpar/vazio/erro, newsletter, conteúdo sanitizado e slug.
2. **SEO:** metadata, canonical, OG/JSON-LD e indexabilidade para post válido/inválido.
3. **Segurança:** conteúdo/link malformado não injeta script ou perde sanitização.
4. **A11y/visual:** legibilidade, headings, links, forms, teclado, 375/768/1440, zoom e Axe.
5. **Gates:** DS, lint, typecheck, unit, build, CSS/bundle e Playwright público allowlisted.

## 🤖 CodeRabbit Integration

> **CodeRabbit Integration**: Disabled
>
> A validação será feita por QA, UX e gates locais porque a integração não está habilitada.

## File List inicial

### Criado nesta preparação

- `docs/stories/2026-10-08-epic22-story8-institucional-editorial.md`

### Alvos previstos para a implementação da story

- `app/sobre/page.tsx`, `src/features/public/about/about-page.tsx`, implementação institucional vigente
- `app/blog/page.tsx`, `src/features/public/blog/blog-page.tsx`, implementação da listagem vigente
- `app/blog/[slug]/page.tsx`
- `src/components/page-clients/blog-post-client.tsx`
- `src/views/public/BlogPost.tsx`
- `src/components/blog/blog-card.tsx` e `src/components/blog/blog-content.tsx`, se alterados
- Units de blog/conteúdo/SEO e specs públicas allowlisted diretamente correspondentes

### Fora do File List e proibido

- Prefixos protegidos da LP; admin blog/editor; APIs/schema/RLS/conteúdo de produção; release.

## Definition of Done

- [x] Story 22.3 concluída.
- [x] AC1–AC6 evidenciados no mesmo SHA.
- [x] Conteúdo real, status publicado, sanitização, slug e links preservados.
- [x] SEO/JSON-LD/indexabilidade e newsletter comprovados.
- [x] A11y, leitura, responsive e diff visual aprovados.
- [x] File List final sem LP protegida.

## Dev Agent Record

### Agent Model Used

GPT-6 (Codex)

### Debug Log References

- `npm run typecheck:epic22` — PASS.
- Suíte unitária/coverage allowlisted — 111 arquivos, 981 testes PASS.
- `npm run test:db` — 16 arquivos, 196 testes PASS no Supabase local isolado.
- Build de produção com webpack — PASS, 42 páginas; CSS 20,4/30 KiB gzip; JS 877,6/1000 KiB, maior chunk 138,5/175 KiB.
- E2E final allowlisted — 40/40 PASS.
- Storybook integrado final — build PASS e 222/222 cenários PASS, com Axe, overflow, teclado/foco e reflow equivalente a 200%.
- Relatório G3: `docs/qa/epic22-g3-identidade-rh.md`.

### Completion Notes

- Institucional e editorial usam conteúdo canônico, sanitização, busca sem acento, estados vazio/indisponível e metadados derivados dos dados reais.
- O G2 de superfície e o G3 integrado foram concluídos sobre o candidato manifestado, sem acessar os prefixos protegidos e sem ação remota.

### File List

- `app/blog/page.tsx`
- `src/lib/search-normalization.ts`
- `src/views/public/About.tsx`
- `src/views/public/Blog.tsx`
- `src/__tests__/views/public/about.test.tsx`
- `src/__tests__/views/public/blog.test.tsx`
- `docs/stories/2026-10-08-epic22-story8-institucional-editorial.md`

## QA Results

**PASS local / Ready for Review.** A revisão de superfície está em `docs/qa/epic22-public-portals-visual-review-2026-10-08.md`; o fechamento integrado está em `docs/qa/epic22-g3-identidade-rh.md`. Build, budgets, E2E, Storybook, Axe, responsividade e contratos aplicáveis passaram. Zoom nativo e leitor de tela nativo não foram executados separadamente; o gate registrou reflow equivalente a 200%, sem declarar certificação WCAG ou release.

## Change Log

| Data | Versão | Descrição | Autor |
|---|---:|---|---|
| 2026-10-08 | 0.1 | Story formal criada para institucional/editorial v3 com conteúdo real, sanitização e SEO preservados. | @sm (River) |
| 2026-10-08 | 1.0 | Implementação, G2 e regressão integrada concluídos localmente; story promovida a Ready for Review. | @dev / @qa (Codex) |
