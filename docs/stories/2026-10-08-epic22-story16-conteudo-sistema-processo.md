---
status: Ready for Review
epic: 22
story: "22.16"
title: "Conteúdo, sistema e Processo da RH"
---

# Story 22.16 — Conteúdo, sistema e Processo da RH

## Status

**Ready for Review — implementação e G2 concluídos localmente; publicação não executada.**

## Executor Assignment

```yaml
executor: "@dev"
quality_gate: "@qa"
quality_gate_tools:
  - testes de editor, sanitização e persistência
  - testes de Processo/Páginas/Configurações
  - Axe, teclado e responsividade
  - lint, typecheck e build
```

**Apoio:** `@ux-design-expert` para editor/estados e `@architect` para limites de publicação e persistência.

## Story

**Como** pessoa administradora,
**quero** Blog, Páginas, Configurações e Processo da RH na nova identidade,
**para** operar as capacidades existentes com clareza sem inventar CMS, publicar conteúdo sem autorização ou transformar o guia de processo em workflow transacional.

## Contexto e valor

Esta story cobre quatro módulos e três entrypoints adicionais do Blog. Cada módulo tem limite próprio: Blog preserva editor/sanitização/persistência; Páginas apresenta somente capacidades existentes; Configurações salva pelo contrato atual; Processo da RH continua um guia informativo. O protótipo não amplia essas capacidades.

## Dependências e fontes

- **Bloqueante:** Story 22.12 concluída.
- Equivalência e omissões do G0: [`docs/design-system/decisoes-e-equivalencia-identidade-rh.md`](../design-system/decisoes-e-equivalencia-identidade-rh.md).
- Requisitos dos quatro módulos: [`docs/design-system/matriz-superficies-identidade-rh.md`](../design-system/matriz-superficies-identidade-rh.md).
- Contrato visual/estados: [`docs/design-system/DESIGN.md`](../design-system/DESIGN.md).
- Gates, sanitização e publicação: [`docs/architecture/plano-implementacao-identidade-rh-2026-10.md`](../architecture/plano-implementacao-identidade-rh-2026-10.md) e [`docs/blog-editorial-architecture.md`](../blog-editorial-architecture.md).

## Acceptance Criteria

1. **Blog e seus três entrypoints completos**
   - `/admin/blog`, `/admin/blog/novo` e `/admin/blog/[id]/editar` recebem o layout v3 mantendo busca, criar, editar, prévia, status e transições existentes.
   - Título, slug, categoria, autor, conteúdo rico, links, SEO e status permanecem disponíveis conforme contrato atual.
   - Novo/editar compartilham o mesmo editor e não divergem em validação ou persistência.

2. **Editor rico preserva conteúdo e segurança**
   - Formatação, links e conteúdo controlado sobrevivem a rerenders, erro de validação e falha de salvamento.
   - Sanitização de entrada/saída e prévia continuam ativas; HTML não confiável não ganha execução.
   - Salvar rascunho/publicar mantém semântica, autorização e resposta reais; o redesign não executa publicação externa automaticamente.

3. **Dirty state, foco e estados de salvamento**
   - Fechar/navegar com alterações pendentes mantém a proteção vigente.
   - `idle/saving/saved/error`, retry, double submit e mensagens são acessíveis e refletem a persistência real.
   - Editor, modais e menus preservam foco, Escape e retorno ao acionador.

4. **Páginas não vira CMS fictício**
   - `/admin/paginas` mostra o catálogo/capacidades existentes e seus estados reais.
   - Editar/publicar página só aparece se já houver contrato persistente atual; caso contrário, é omitido ou somente leitura.
   - Nenhum conteúdo local demonstrativo é tratado como página publicada.

5. **Configurações usa o contrato atual**
   - Campos, preferências, alertas, validação e persistência existentes são preservados.
   - Dado indisponível não recebe valor default ou sucesso inventado.
   - Salvar só confirma após resposta real e mantém os dados em caso de falha.

6. **Processo da RH permanece informativo**
   - Etapas, responsáveis, links e query params existentes continuam navegáveis.
   - Selecionar etapa não registra conclusão, não libera oferta, não altera status e não dispara mensagem.
   - A interface comunica claramente sua natureza de guia/consulta.

7. **Acessibilidade, conteúdo extremo e responsividade**
   - Blog/editor, catálogo de páginas, configurações e processo funcionam por teclado, têm foco visível, labels/erros e anúncios adequados.
   - 375/768/1440 px e zoom 200% preservam toolbar/editor, listas, formulários e mapa de processo sem overflow da página.
   - Axe A/AA e revisão humana cobrem rich text, dialogs, tabs/etapas e feedback de persistência.

8. **Contratos e dados preservados**
   - Nenhum endpoint, schema, RLS/RBAC, sanitizer, status editorial ou modelo de configurações/processo é alterado por aparência.
   - Novas capacidades de CMS, scheduler, workflow de processo ou publicação exigem iniciativa própria.
   - Fixtures ficam em testes e não promovem copy demonstrativa ao runtime.

9. **Exclusão estrita da LP Departamento Pessoal do Zero**
   - Nenhum arquivo dos prefixos protegidos é lido, alterado, testado ou capturado.
   - Nenhum conteúdo/copy da campanha é usado como fixture desta story.
   - Não há alteração global de estilo, rota ou publicação com impacto indireto.

10. **G2 e limites de entrega**
    - Unit, integração/E2E isolada aplicável, sanitização, Axe, responsividade, lint, typecheck, build, DS e budgets passam no mesmo SHA.
    - Não há envio, publicação externa, push, PR, deploy ou operação em produção.

## Tasks / Subtasks

- [x] **1. Inventariar contratos dos quatro módulos** (AC: 1, 4, 5, 6, 8)
  - [x] Mapear campos, ações, estados, rotas, persistência e capacidades por módulo.
  - [x] Manter CMS/scheduler/workflow/ações sem contrato fora do escopo.
  - [x] Preservar semântica editorial e natureza informativa do Processo.

- [x] **2. Adaptar Blog e editor rico** (AC: 1, 2, 3, 7)
  - [x] Preservar lista, novo, editar, toolbar, prévia e feedback v3.
  - [x] Preservar conteúdo controlado, sanitização, dirty state e persistência.
  - [x] Validar transições editoriais em integração isolada sem publicação externa.

- [x] **3. Adaptar Páginas e Configurações** (AC: 4, 5, 7)
  - [x] Manter Páginas somente leitura e rotular inventário como rota catalogada.
  - [x] Remover usuários/preferências locais inventados e declarar fontes indisponíveis.
  - [x] Exibir indisponibilidade sem sucesso ou valor default fictício.

- [x] **4. Adaptar Processo da RH** (AC: 6, 7, 8)
  - [x] Preservar tokens/primitivas v3 do mapa e detalhes.
  - [x] Preservar query params, links e seleção informativa.
  - [x] Provar em teste focado que seleção não produz mutação.

- [x] **5. Executar G2** (AC: 2, 3, 7, 9, 10)
  - [x] Rodar unitários focados de Blog, Páginas, Configurações e Processo.
  - [x] Revisar teclado, Axe, 375/768/1440, zoom 200% e conteúdo longo.
  - [x] Auditar diff/File List e ausência de publicação externa/alteração na LP.

## Dev Notes

- `src/components/blog/blog-rich-text-editor.tsx` é parte de um fluxo operacional; não trocar por textarea simplificada.
- `src/features/admin/pages/model/site-pages.ts` descreve o catálogo atual e não prova a existência de CMS persistente.
- `src/features/admin/processo/processo-rh.ts` é conteúdo de guia; seleção é apresentação, não evento de domínio.
- Ações externas de publicação/envio exigem autorização específica além do redesign.

## Testing

1. **Blog/editor:** conteúdo controlado, formatação, links, sanitização, prévia, rascunho/publicação vigente, dirty state, erro/retry/double submit.
2. **Páginas:** catálogo/estados e ausência de edição quando não há contrato.
3. **Configurações:** validação/persistência real, indisponível e erro conservando dados.
4. **Processo:** query params, seleção, links e prova de ausência de mutação.
5. **A11y/responsivo:** teclado, foco, Escape, labels/erros, Axe, 375/768/1440 e zoom 200%.
6. **Guarda da LP/publicação:** nenhum path protegido, fixture da campanha ou ação externa.
7. **Gates:** `git diff --check`, `npm run validate-design-system`, `npm run lint`, `npm run typecheck`, `npm run test:unit`, E2E focado via `scripts/run-playwright.mjs`, `npm run build`, `npm run css:check` e `npm run bundle:check`.

## 🤖 CodeRabbit Integration

> **CodeRabbit Integration**: Disabled
>
> QA, UX e arquitetura validam editor, sanitização, persistência e limites funcionais.

## File List inicial

### Criado nesta preparação

- `docs/stories/2026-10-08-epic22-story16-conteudo-sistema-processo.md`

### Alvos previstos para a implementação da story

- `src/features/admin/blog/admin-blog-page.tsx`
- `src/features/admin/blog/admin-blog-editor.tsx`
- `src/components/blog/blog-rich-text-editor.tsx`
- `app/admin/blog/page.tsx`
- `app/admin/blog/novo/page.tsx`
- `app/admin/blog/[id]/editar/page.tsx`
- `src/features/admin/pages/admin-pages-page.tsx`
- `src/features/admin/pages/model/site-pages.ts`
- `app/admin/paginas/page.tsx`
- `src/features/admin/settings/admin-settings-page.tsx`
- `src/features/admin/settings/model/admin-settings.ts`
- `app/admin/configuracoes/page.tsx`
- `src/features/admin/processo/admin-process-page.tsx`
- `src/features/admin/processo/processo-rh.ts`
- `src/features/admin/processo/processo.module.css`
- `app/admin/processo/page.tsx`
- Testes unitários/E2E diretamente correspondentes aos quatro módulos.

### Fora do File List e proibido

- `src/features/public/landing-pages/departamento-pessoal-do-zero/**`
- `app/lp/departamento-pessoal-do-zero/**`
- Novo CMS/scheduler/workflow, APIs/schemas, publicação externa, produção e workflows de release.

## Definition of Done

- [x] Story 22.12 concluída e recurso compartilhado referenciado.
- [x] AC1–AC10 evidenciados no mesmo SHA.
- [x] Blog/editor preservam conteúdo, sanitização, dirty state e retry de salvamento.
- [x] Páginas, Configurações e Processo respeitam os limites contratuais sem dados inventados.
- [x] Nenhuma alteração/captura da LP protegida nem publicação externa.
- [x] File List final atualizado.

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

- Blog, Páginas, Configurações e Processo preservam persistência, sanitização, consulta read-only e estados indisponíveis sem dados inventados.
- O G2 de superfície e o G3 integrado foram concluídos sobre o candidato manifestado, sem acessar os prefixos protegidos e sem ação remota.

### File List

- `src/features/admin/blog/admin-blog-editor.tsx`
- `src/features/admin/pages/admin-pages-page.tsx`
- `src/features/admin/settings/model/admin-settings.ts`
- `src/views/admin/AdminSettingsPage.tsx`
- `src/__tests__/features/admin-blog.test.tsx`
- `src/__tests__/views/admin-settings-page.test.tsx`
- `tests/admin-polish.spec.ts`
- `docs/stories/2026-10-08-epic22-story16-conteudo-sistema-processo.md`

## QA Results

**PASS local / Ready for Review.** A revisão de superfície está em `docs/qa/epic22-admin-visual-review-2026-10-08.md`; o fechamento integrado está em `docs/qa/epic22-g3-identidade-rh.md`. Build, budgets, E2E, Storybook, Axe, responsividade e contratos aplicáveis passaram. Zoom nativo e leitor de tela nativo não foram executados separadamente; o gate registrou reflow equivalente a 200%, sem declarar certificação WCAG ou release.

## Change Log

| Data | Versão | Descrição | Autor |
|---|---:|---|---|
| 2026-10-08 | 0.1 | Story formal criada para Blog, Páginas, Configurações e Processo da RH com persistência e limites funcionais. | @sm (River) |
| 2026-10-08 | 0.2 | Blog com retry explícito; Páginas, Configurações e Processo mantidos honestos, read-only quando não há contrato e sem dados inventados. G2 pendente. | @dev (Codex) |
| 2026-10-08 | 1.0 | Implementação, G2 e regressão integrada concluídos localmente; story promovida a Ready for Review. | @dev / @qa (Codex) |
