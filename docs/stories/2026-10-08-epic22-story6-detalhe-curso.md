---
status: Ready for Review
epic: 22
story: "22.6"
title: "Detalhe de curso na identidade RH"
---

# Story 22.6 — Detalhe de curso na identidade RH

## Status

**Ready for Review — implementação e G2 concluídos localmente; publicação não executada.**

## Executor Assignment

```yaml
executor: "@dev"
quality_gate: "@qa"
quality_gate_tools:
  - testes do detalhe, turma e CTA
  - validação SEO/JSON-LD, Axe e responsividade
  - lint, typecheck, unit e build
```

**Apoio:** `@ux-design-expert` para hierarquia/tabs/FAQ e `@architect` para metadata e dados.

## Story

**Como** visitante avaliando um curso,
**quero** consultar programa, público, oferta e próximas turmas em uma página clara,
**para** escolher uma turma válida e seguir para pré-inscrição ou orçamento sem perder contexto.

## Contexto e valor

O detalhe conecta descoberta e a jornada transacional de 22.10. A migração preserva conteúdo completo, slug, SEO e seleção de turma. Mudanças visuais não podem transformar manifestação de interesse ou pré-inscrição em compra/vaga confirmada.

## Dependências e fontes

- **Bloqueante:** Story 22.3 concluída; Story 22.5 é coordenação recomendada para padrões de turma/card, sem bloquear o início.
- Contrato de `/cursos/[slug]` e V1/V3/V6: [`docs/design-system/matriz-superficies-identidade-rh.md`](../design-system/matriz-superficies-identidade-rh.md).
- Regras de seleção/pré-inscrição e fatos de domínio: [`docs/design-system/decisoes-e-equivalencia-identidade-rh.md`](../design-system/decisoes-e-equivalencia-identidade-rh.md).
- DS e SEO/performance: [`docs/design-system/DESIGN.md`](../design-system/DESIGN.md) e [`docs/architecture/plano-implementacao-identidade-rh-2026-10.md`](../architecture/plano-implementacao-identidade-rh-2026-10.md).

## Acceptance Criteria

1. **Conteúdo completo e real**
   - Título, resumo, duração, público, programa/módulos, metodologia, instrutor, FAQ, depoimento e informações comerciais atuais continuam disponíveis quando fornecidos.
   - Ausência de conteúdo usa tratamento honesto; nenhum dado do protótipo preenche lacunas.
   - Conteúdo longo, múltiplos módulos e valores ausentes não quebram hierarquia ou navegação.

2. **Turmas e CTA equivalentes**
   - Próximas turmas preservam data, modalidade, local, status/capacidade e elegibilidade provenientes do contrato real.
   - Radiogroup/seleção é acessível e mantém `classId` no link/deep link do checkout.
   - CTA continua sendo pré-inscrição quando elegível e manifestação/orçamento quando aplicável; a página declara que não confirma vaga nem cobrança.

3. **Interações acessíveis**
   - Tabs/âncoras, accordion/FAQ e seleção de turma funcionam por teclado, com nomes, estado, foco e Escape quando aplicável.
   - Sticky/sidebar no desktop não encobre conteúdo; mobile reordena oferta e ação sem duplicar controles inconsistentes.
   - Foco visível, target size, contraste, reduced motion e Axe A/AA passam com revisão humana.

4. **Slug, falhas e navegação**
   - Slug válido renderiza o curso correto; slug inexistente/indisponível segue o contrato de not-found/erro atual.
   - Reload, back/forward e query `checkout`/`classId` preservam contexto sem loop ou seleção inválida.
   - Falha de catálogo não cria página falsa nem sucesso aparente.

5. **SEO e dados estruturados**
   - `generateMetadata`, canonical, Open Graph, breadcrumbs e JSON-LD permanecem derivados do curso/turmas reais.
   - Conteúdo sanitizado e indexabilidade atual são preservados; URL/slug não muda.
   - Imagens têm dimensões, alt e carregamento apropriados.

6. **Identidade, qualidade e limites**
   - Página usa shell/primitivas/padrões v3 sem hex solto ou duplicação de escala.
   - Units do detalhe, SEO e jornada CTA passam; viewports 375/768/1440, zoom 200% e build/budgets são verificados.
   - Nenhum arquivo/teste/captura da LP protegida, API/schema/RLS ou publicação entra na story.

## Tasks / Subtasks

- [x] **1. Inventariar conteúdo, estados e contratos** (AC: 1, 2, 4, 5)
  - [x] Mapear cada bloco à origem real, fallback atual e teste correspondente.
  - [x] Confirmar CTA/seleção/query/slug e metadados antes do reskin.
- [x] **2. Implementar detalhe v3** (AC: 1, 2, 3, 6)
  - [x] Compor programa, oferta, FAQ e sidebar com componentes aprovados.
  - [x] Preservar handlers, analytics, seleção e links existentes.
- [x] **3. Tratar estados e SEO** (AC: 4, 5)
  - [x] Validar slug inválido, indisponível, ausência de turma e deep links.
  - [x] Conferir metadata/JSON-LD/breadcrumbs contra os dados renderizados.
- [x] **4. Executar G2** (AC: 3, 6)
  - [x] Rodar units, jornada pública/checkout focada sem escrita, Axe e revisão visual.
  - [x] Verificar responsive/zoom, build, budgets e proteção da LP.

## Dev Notes

### Regras técnicas extraídas das fontes

- `app/cursos/[slug]/page.tsx` mantém dados/metadata; `course-detail-client.tsx` gerencia params; `CourseDetail.tsx` contém apresentação relevante.
- `classId` é contrato entre detalhe e checkout; não normalizar ou substituir por índice visual.
- `FAQ`/JSON-LD deve refletir conteúdo verdadeiro, não uma cópia visual divergente.
- Story 22.10 consome este contrato; qualquer mudança funcional precisa ser tratada antes dela.

### Project Structure Notes

- Preservar a rota server e o client boundary existente.
- Reusar Accordion, Tabs, Card e padrões de curso de 22.2; não criar sistema local de componentes.

## Testing

1. **Unitário:** conteúdo, seleção de turma, CTA, ausência de turma, slug/estado e acessibilidade do detalhe.
2. **SEO:** metadata, canonical, JSON-LD e breadcrumbs com dados reais e casos ausentes.
3. **Integração de navegação:** detalhe → checkout com `classId`, manifestação/orçamento e voltar/reload.
4. **A11y/visual:** tabs/FAQ/radiogroup, teclado, 375/768/1440, zoom e Axe.
5. **Gates:** DS, lint, typecheck, unit, build, CSS/bundle e Playwright allowlisted aplicável.

## 🤖 CodeRabbit Integration

> **CodeRabbit Integration**: Disabled
>
> A validação será feita por QA, UX e gates locais porque a integração não está habilitada.

## File List inicial

### Criado nesta preparação

- `docs/stories/2026-10-08-epic22-story6-detalhe-curso.md`

### Alvos previstos para a implementação da story

- `app/cursos/[slug]/page.tsx`
- `src/components/page-clients/course-detail-client.tsx`
- `src/views/public/CourseDetail.tsx`
- `src/features/public/course-detail/` se já for o adaptador vigente identificado na implementação
- `src/lib/seo.ts` somente se necessário para preservar/ajustar apresentação estruturada sem mudar contrato
- `src/__tests__/views/public/course-detail.test.tsx`, testes SEO e specs públicas diretamente correspondentes

### Fora do File List e proibido

- Prefixos protegidos da LP; checkout/confirmacão 22.10; APIs/schema/RLS; admin; release.

## Definition of Done

- [x] Story 22.3 concluída.
- [x] AC1–AC6 evidenciados no mesmo SHA.
- [x] Conteúdo, turma, CTA, `classId`, slug e SEO preservados.
- [x] Tabs/FAQ/seleção aprovados em teclado, Axe e responsive.
- [x] Nenhuma promessa de pagamento/vaga ou dado demonstrativo incluído.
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

- Detalhe de curso mantém conteúdo real, seleção de turma acessível, `classId`, SEO e ausência honesta; promessas e controles sem fonte foram removidos.
- O G2 de superfície e o G3 integrado foram concluídos sobre o candidato manifestado, sem acessar os prefixos protegidos e sem ação remota.

### File List

- `src/views/public/CourseDetail.tsx`
- `src/__tests__/views/public/course-detail.test.tsx`
- `docs/stories/2026-10-08-epic22-story6-detalhe-curso.md`

## QA Results

**PASS local / Ready for Review.** A revisão de superfície está em `docs/qa/epic22-public-portals-visual-review-2026-10-08.md`; o fechamento integrado está em `docs/qa/epic22-g3-identidade-rh.md`. Build, budgets, E2E, Storybook, Axe, responsividade e contratos aplicáveis passaram. Zoom nativo e leitor de tela nativo não foram executados separadamente; o gate registrou reflow equivalente a 200%, sem declarar certificação WCAG ou release.

## Change Log

| Data | Versão | Descrição | Autor |
|---|---:|---|---|
| 2026-10-08 | 0.1 | Story formal criada para detalhe de curso v3, dados/oferta, acessibilidade, SEO e contexto de pré-inscrição. | @sm (River) |
| 2026-10-08 | 1.0 | Implementação, G2 e regressão integrada concluídos localmente; story promovida a Ready for Review. | @dev / @qa (Codex) |
