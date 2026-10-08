---
status: Ready for Review
epic: 22
story: "22.5"
title: "Catálogo e agenda na identidade RH"
---

# Story 22.5 — Catálogo e agenda na identidade RH

## Status

**Ready for Review — implementação e G2 concluídos localmente; publicação não executada.**

## Executor Assignment

```yaml
executor: "@dev"
quality_gate: "@qa"
quality_gate_tools:
  - testes de busca, filtros, query params e agenda
  - Axe e revisão responsiva/visual
  - lint, typecheck, unit, E2E e build
```

**Apoio:** `@ux-design-expert` para legibilidade dos filtros/cards/calendário e `@architect` para preservação de SSR/dados.

## Story

**Como** pessoa que procura uma capacitação,
**quero** pesquisar cursos e comparar turmas na agenda com a nova identidade,
**para** encontrar uma opção real sem perder filtros, datas, modalidade ou disponibilidade.

## Contexto e valor

Catálogo e agenda compartilham o domínio de descoberta, mas mantêm experiências próprias: `/cursos` filtra ofertas publicadas; `/agenda` alterna lista/calendário sobre turmas válidas. O redesign não autoriza fallback fictício nem muda regras de elegibilidade.

## Dependências e fontes

- **Bloqueante:** Story 22.3 concluída.
- Contratos de `/cursos` e `/agenda`, testes V1/V2/V6: [`docs/design-system/matriz-superficies-identidade-rh.md`](../design-system/matriz-superficies-identidade-rh.md).
- Controle → contrato para busca e agenda: [`docs/design-system/decisoes-e-equivalencia-identidade-rh.md`](../design-system/decisoes-e-equivalencia-identidade-rh.md).
- Componentes, tokens e a11y: [`docs/design-system/DESIGN.md`](../design-system/DESIGN.md).
- Dados/SEO/G2: [`docs/architecture/plano-implementacao-identidade-rh-2026-10.md`](../architecture/plano-implementacao-identidade-rh-2026-10.md).

## Acceptance Criteria

1. **Catálogo funcionalmente equivalente**
   - Busca acentuada, limpeza, categorias, contagem, filtros, query params e paginação/composição existentes continuam funcionando.
   - Somente cursos permitidos pelo status público aparecem; cards preservam título, modalidade, duração e CTA/destino reais.
   - Loading, vazio, sem resultado e indisponibilidade são visualmente distintos e não injetam fallback fictício.

2. **Agenda funcionalmente equivalente**
   - Alternância lista/calendário, busca, modalidade, área, cidade, ordenação e query params atuais permanecem íntegros.
   - Datas, localidades, capacidade, vagas e status são derivados das turmas reais; capacidade indefinida não é apresentada como lotada ou disponível.
   - Turma encerrada/indisponível segue o contrato existente; nenhum badge visual altera elegibilidade.

3. **Identidade e composição v3**
   - Filtros, cards, calendário, cabeçalhos e estados usam shell/padrões/tokens de 22.2–22.3 sem hex ou escala paralela.
   - A hierarquia permanece legível com títulos longos, múltiplas categorias, datas extensas e valores ausentes.
   - Ciano não é usado como texto pequeno sobre branco; status não depende só de cor.

4. **URLs, SEO e navegação**
   - Slugs, links, deep links e query params sobrevivem a reload, voltar/avançar e compartilhamento.
   - Metadata/canonical das duas rotas, SSR e analytics existentes não são degradados.
   - A seleção leva ao detalhe/checkout correto sem alterar `classId` ou criar compra implícita.

5. **A11y e responsividade**
   - Busca e filtros têm labels/nome acessível; resultados e mudanças relevantes são anunciados sem ruído.
   - Calendário/lista são operáveis por teclado, com foco visível; mobile mantém informação equivalente ou região rolável nomeada.
   - 375/768/1440 px, zoom 200%, reduced motion, Axe A/AA e revisão humana passam sem overflow de página.

6. **Qualidade, limites e proteção**
   - Tests units e `agenda-runtime`/jornadas públicas cobrem busca, limpar, query, vazio e dados reais.
   - Nenhuma API, schema, RLS, seed, status de domínio ou conteúdo comercial é alterado.
   - Prefixos da LP protegida ficam fora de leitura, diff, fixture, Axe, Playwright, screenshots e snapshots.
   - Atualização visual de baseline exige diff revisado; sem push/deploy/publicação.

## Tasks / Subtasks

- [x] **1. Mapear contratos e baseline** (AC: 1, 2, 4)
  - [x] Inventariar filtros, params, estados, campos e destinos de ambas as rotas.
  - [x] Relacionar cada badge/data/vaga à fonte operacional; identificar ausência honesta.
- [x] **2. Migrar catálogo para v3** (AC: 1, 3, 5)
  - [x] Compor filtros e cards com primitivas/padrões aprovados.
  - [x] Preservar busca, limpeza, contagem, estados e links.
- [x] **3. Migrar agenda para v3** (AC: 2, 3, 5)
  - [x] Adaptar lista/calendário e controles sem mudar regras ou URL state.
  - [x] Tratar mobile, teclado, conteúdo extremo e scroll acessível.
- [x] **4. Validar integração e G2** (AC: 4, 5, 6)
  - [x] Rodar units, agenda runtime, jornadas públicas e Axe em allowlist.
  - [x] Revisar 375/768/1440/zoom, diff visual, SEO, build e budgets.

## Dev Notes

### Regras técnicas extraídas das fontes

- Não duplicar catálogo ou turmas em fixtures de produção; erro/indisponibilidade permanece explícito.
- Query params são parte do contrato de navegação. A aparência não pode resetar filtros ou `classId`.
- `course-card`, `calendar-view` e `class-card` devem reusar as variantes v3 quando já cobrem o caso.
- Pré-inscrição, matrícula e pagamento são fatos separados; este escopo só descobre oferta/turma.

### Project Structure Notes

- Features ficam em `src/features/public/{courses,agenda}/`; views/componentes existentes permanecem válidos enquanto consumidores reais.
- Rotas App Router continuam finas e responsáveis por metadata/SSR.

## Testing

1. **Unitário:** busca com/sem acento, filtros, limpar, status, vazio/erro, params e cards.
2. **E2E:** `tests/agenda-runtime.spec.ts`, jornadas públicas e busca/motion aplicáveis, com allowlist revisada.
3. **A11y:** labels, anúncios, teclado, foco, calendário/tabela e estados além da cor.
4. **Visual/responsivo:** 375/768/1440 e zoom 200%, dados longos/ausentes, lista/calendário.
5. **Gates:** DS, lint, typecheck, unit, build, CSS/bundle e SEO aplicável.

## 🤖 CodeRabbit Integration

> **CodeRabbit Integration**: Disabled
>
> A validação será feita por QA, UX e gates locais porque a integração não está habilitada.

## File List inicial

### Criado nesta preparação

- `docs/stories/2026-10-08-epic22-story5-catalogo-agenda.md`

### Alvos previstos para a implementação da story

- `app/cursos/page.tsx`, `src/features/public/courses/courses-page.tsx`, implementação pública de cursos vigente
- `app/agenda/page.tsx`, `src/features/public/agenda/agenda-page.tsx`, implementação pública de agenda vigente
- `src/components/courses/course-card.tsx`
- `src/components/agenda/calendar-view.tsx` e `src/components/agenda/class-card.tsx`
- Stories/tests dos componentes alterados e units das views
- `tests/agenda-runtime.spec.ts` e specs públicas allowlisted diretamente correspondentes

### Fora do File List e proibido

- Prefixos protegidos da LP; detalhe/checkout; APIs/schema/RLS/seeds; admin; deploy.

## Definition of Done

- [x] Story 22.3 concluída.
- [x] AC1–AC6 evidenciados no mesmo SHA.
- [x] Busca, filtros, query params, lista/calendário e estados preservados.
- [x] Dados reais e ausência honesta comprovados.
- [x] A11y, responsividade, visual e SEO aprovados.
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

- Busca e filtros do catálogo e da agenda preservam acentos, query params, back/forward, contagem, paginação, modos de agenda e estados honestos.
- O G2 de superfície e o G3 integrado foram concluídos sobre o candidato manifestado, sem acessar os prefixos protegidos e sem ação remota.

### File List

- `src/lib/search-normalization.ts`
- `src/views/public/Courses.tsx`
- `src/views/public/Agenda.tsx`
- `src/__tests__/views/public/courses.test.tsx`
- `src/__tests__/views/public/agenda.test.tsx`
- `docs/stories/2026-10-08-epic22-story5-catalogo-agenda.md`

## QA Results

**PASS local / Ready for Review.** A revisão de superfície está em `docs/qa/epic22-public-portals-visual-review-2026-10-08.md`; o fechamento integrado está em `docs/qa/epic22-g3-identidade-rh.md`. Build, budgets, E2E, Storybook, Axe, responsividade e contratos aplicáveis passaram. Zoom nativo e leitor de tela nativo não foram executados separadamente; o gate registrou reflow equivalente a 200%, sem declarar certificação WCAG ou release.

## Change Log

| Data | Versão | Descrição | Autor |
|---|---:|---|---|
| 2026-10-08 | 0.1 | Story formal criada para catálogo/agenda v3 com busca, filtros, dados reais e regressão verificável. | @sm (River) |
| 2026-10-08 | 1.0 | Implementação, G2 e regressão integrada concluídos localmente; story promovida a Ready for Review. | @dev / @qa (Codex) |
