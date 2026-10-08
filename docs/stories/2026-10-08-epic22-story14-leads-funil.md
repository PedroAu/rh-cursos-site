---
status: Ready for Review
epic: 22
story: "22.14"
title: "Leads e funil sobre o domínio existente"
---

# Story 22.14 — Leads e funil sobre o domínio existente

## Status

**Ready for Review — implementação e G2 concluídos localmente; publicação não executada.**

## Executor Assignment

```yaml
executor: "@dev"
quality_gate: "@qa"
quality_gate_tools:
  - testes unitários de busca, filtros e timeline
  - E2E focado em leads no ambiente isolado
  - Axe, teclado e responsividade
  - lint, typecheck e build
```

**Apoio:** `@po` para equivalência do funil e `@ux-design-expert` para tabela/funil e timeline.

## Story

**Como** pessoa administradora responsável por leads,
**quero** consultar os mesmos leads em uma apresentação coerente com a identidade RH,
**para** buscar, filtrar e entender origem, estágio e histórico sem criar notas, mensagens ou transições fictícias.

## Contexto e valor

A referência propõe funil, tabela, timeline e ações comerciais. Tabela e eventual funil devem ser projeções do mesmo domínio vigente. Timeline exibe apenas eventos persistidos/derivados por contratos atuais. Notas, mensagens, envio e automações novas permanecem fora do escopo até existir contrato específico.

## Dependências e fontes

- **Bloqueante:** Story 22.12 concluída.
- Mapa controle → contrato e omissões: [`docs/design-system/decisoes-e-equivalencia-identidade-rh.md`](../design-system/decisoes-e-equivalencia-identidade-rh.md).
- Requisitos de Leads: [`docs/design-system/matriz-superficies-identidade-rh.md`](../design-system/matriz-superficies-identidade-rh.md).
- Contrato visual e de estados: [`docs/design-system/DESIGN.md`](../design-system/DESIGN.md).
- Fase administrativa, dados e integração isolada: [`docs/architecture/plano-implementacao-identidade-rh-2026-10.md`](../architecture/plano-implementacao-identidade-rh-2026-10.md).

## Acceptance Criteria

1. **Tabela e funil representam o mesmo domínio**
   - Lista e qualquer visualização por estágio usam os mesmos IDs, registros, status e filtros provenientes do contrato atual.
   - Totais por estágio são derivados dos dados disponíveis e não de arrays demonstrativos.
   - Se o contrato não sustentar funil equivalente, a story mantém a tabela e omite a visualização sem simular suporte.

2. **Busca, origem, status e filtros preservados**
   - Busca e filtros existentes mantêm semântica, combinação, paginação e estado na navegação.
   - Origem, interesse, status/estágio e datas exibem valores reais; desconhecido/ausente recebe tratamento honesto.
   - Alterar visualização não perde a consulta atual nem troca enums por nomes do protótipo.

3. **Timeline somente com eventos reais**
   - A timeline mostra eventos provenientes do ingestion/model/server vigentes, com ordenação e datas corretas.
   - Evento ausente não é preenchido por texto genérico; erro/indisponibilidade são diferenciados de timeline vazia.
   - Conteúdo, links e dados privados preservam sanitização e autorização existentes.

4. **Ações limitadas ao contrato atual**
   - Visualizar/editar/transicionar aparecem somente quando já autorizados e persistidos pelo runtime.
   - Nota nova, envio de email/WhatsApp, tarefa, automação e contato automático ficam omitidos sem contrato específico.
   - Nenhum botão demonstra sucesso local ou adiciona item de timeline sem resposta verdadeira.

5. **Recurso compartilhado e persistência preservados**
   - Leads continuam consumindo a base de 22.12, configs/read models e API existentes sem fork do `AdminResourcePage`.
   - Sucesso/erro/loading/dirty state seguem os mesmos contratos e mantêm dados digitados após falha.
   - Mudança de estágio, quando já suportada, mantém validação, autorização e rollback visual em caso de erro.

6. **Acessibilidade e responsividade**
   - Tabela/funil, filtros, timeline e ações funcionam por teclado, têm foco visível, nomes acessíveis e estados além da cor.
   - 375/768/1440 px e zoom 200% usam scroll interno acessível quando necessário, sem overflow da página.
   - Axe A/AA e revisão humana cobrem ordem de leitura, datas, estados e controles.

7. **Dados, privacidade e desempenho**
   - Nenhum PII novo é exposto, logado ou copiado para fixture; permissões atuais são preservadas.
   - Carregamento da timeline não amplia consulta indiscriminadamente nem injeta biblioteca pesada no bundle público.
   - Dados demonstrativos ficam somente em testes/Storybook identificados.

8. **Exclusão estrita da LP Departamento Pessoal do Zero**
   - Nenhum arquivo dos prefixos protegidos é lido, alterado, testado ou capturado.
   - Não há mudança de tokens/defaults globais nem browser test da campanha.

9. **G2 e limites de contrato**
   - Unit, integração/E2E isolada, Axe, responsividade, lint, typecheck, build, DS e budgets passam no mesmo SHA.
   - Não há novo endpoint, schema, RLS, mensageria, automação, push, PR, deploy ou publicação.

## Tasks / Subtasks

- [x] **1. Mapear domínio e capacidades de Leads** (AC: 1, 2, 3, 4)
  - [x] Inventariar campos, status, filtros, ações, eventos e fontes reais.
  - [x] Classificar timeline como suportada e funil como omitido sem contrato adicional.
  - [x] Registrar capacidades sem contrato por omissão na UI.

- [x] **2. Adaptar lista, filtros e eventual funil** (AC: 1, 2, 5, 6)
  - [x] Preservar identidade v3 sem duplicar domínio.
  - [x] Preservar busca, query, filtros, paginação e seleção por deep link.
  - [x] Omitir funil sem fonte/contrato adicional.

- [x] **3. Adaptar timeline e ações válidas** (AC: 3, 4, 7)
  - [x] Renderizar somente eventos reais e estados não felizes.
  - [x] Preservar ações existentes e remover affordances fictícias.
  - [x] Preservar BFF administrativo fail-closed e dados seguros da timeline.

- [x] **4. Validar integração isolada** (AC: 2, 3, 4, 5)
  - [x] Testar filtros, intervalo inválido, timeline vazia/erro e retry.
  - [x] Executar mutações apenas no ambiente gravável aprovado.
  - [x] Confirmar que nenhuma ação local produz falso sucesso.

- [x] **5. Executar G2** (AC: 6, 8, 9)
  - [x] Rodar testes focados, inclusive 401/403 da timeline.
  - [x] Rodar Axe, responsividade e revisão de conteúdo extremo.
  - [x] Auditar diff/File List e ausência de alteração nos prefixos protegidos.

## Dev Notes

- `src/lib/hooks/useAdminSearch.ts` preserva o contrato de busca; não inventar busca global cruzando recursos.
- A timeline possui camadas de ingestion/model/server/types; manter responsabilidades e não fabricar eventos na view.
- Funil é uma projeção, não um segundo banco de estado. Sem equivalência comprovada, a tabela permanece a interface operacional.
- Notas e mensagens novas estão no backlog separado do G0.

## Testing

1. **Unitário:** busca/filtros/paginação, agrupamento por estágio, timeline ordenada e estados ausentes.
2. **Integração isolada:** transições já suportadas, falha/retry, autorização e ausência de falso sucesso.
3. **E2E focado:** tabela e visualização equivalente usam a mesma consulta/registro.
4. **A11y/responsivo:** teclado, foco, nomes, estado além da cor, Axe, 375/768/1440 e zoom 200%.
5. **Privacidade:** nenhum PII adicional em fixture/log/snapshot.
6. **Guarda da LP:** diff/allowlist sem leitura ou navegação da campanha.
7. **Gates:** `git diff --check`, `npm run validate-design-system`, `npm run lint`, `npm run typecheck`, `npm run test:unit`, Playwright focado via `scripts/run-playwright.mjs`, `npm run build`, `npm run css:check` e `npm run bundle:check`.

## 🤖 CodeRabbit Integration

> **CodeRabbit Integration**: Disabled
>
> QA, produto, UX e gates locais validam esta story.

## File List inicial

### Criado nesta preparação

- `docs/stories/2026-10-08-epic22-story14-leads-funil.md`

### Alvos previstos para a implementação da story

- `src/features/admin/resources/admin-resource-page.tsx`
- `src/views/admin/AdminResourcePage.tsx`
- `src/lib/admin-resource-configs.tsx`
- `src/lib/hooks/useAdminSearch.ts`
- `src/features/admin/leads/timeline/ingestion.ts`
- `src/features/admin/leads/timeline/lead-timeline.tsx`
- `src/features/admin/leads/timeline/model.ts`
- `src/features/admin/leads/timeline/server.ts`
- `src/features/admin/leads/timeline/types.ts`
- `app/admin/leads/page.tsx`
- Testes unitários/E2E diretamente correspondentes a Leads e timeline.

### Fora do File List e proibido

- `src/features/public/landing-pages/departamento-pessoal-do-zero/**`
- `app/lp/departamento-pessoal-do-zero/**`
- Novas notas/mensagens/automações, APIs/schemas, produção e workflows de release.

## Definition of Done

- [x] Story 22.12 concluída e recurso compartilhado referenciado.
- [x] AC1–AC9 evidenciados no mesmo SHA.
- [x] Funil omitido explicitamente por ausência de contrato adicional.
- [x] Timeline e ações exibem somente contratos reais; intervalo inválido não consulta o BFF.
- [x] Nenhuma leitura/alteração/captura da LP protegida neste lote.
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

- Leads preservam busca, filtros, deep link e timeline real; funil e ações sem contrato permanecem omitidos.
- O G2 de superfície e o G3 integrado foram concluídos sobre o candidato manifestado, sem acessar os prefixos protegidos e sem ação remota.

### File List

- `src/features/admin/dashboard/admin-dashboard-page.tsx`
- `src/views/admin/AdminResourcePage.tsx`
- `src/features/admin/leads/timeline/lead-timeline.tsx`
- `src/features/admin/leads/timeline/server.ts`
- `src/__tests__/views/admin-resource-instructors-leads.test.tsx`
- `src/__tests__/features/lead-timeline-component.test.tsx`
- `src/__tests__/app/api/admin-lead-timeline-route.test.ts`
- `docs/stories/2026-10-08-epic22-story14-leads-funil.md`

## QA Results

**PASS local / Ready for Review.** A revisão de superfície está em `docs/qa/epic22-admin-visual-review-2026-10-08.md`; o fechamento integrado está em `docs/qa/epic22-g3-identidade-rh.md`. Build, budgets, E2E, Storybook, Axe, responsividade e contratos aplicáveis passaram. Zoom nativo e leitor de tela nativo não foram executados separadamente; o gate registrou reflow equivalente a 200%, sem declarar certificação WCAG ou release.

## Change Log

| Data | Versão | Descrição | Autor |
|---|---:|---|---|
| 2026-10-08 | 0.1 | Story formal criada para Leads, equivalência tabela/funil, timeline real e omissão de ações sem contrato. | @sm (River) |
| 2026-10-08 | 0.2 | Deep link de lead, filtros de timeline preservados, intervalo validado e cobertura 403 adicionada; funil permanece omitido. G2 pendente. | @dev (Codex) |
| 2026-10-08 | 1.0 | Implementação, G2 e regressão integrada concluídos localmente; story promovida a Ready for Review. | @dev / @qa (Codex) |
