---
status: Ready for Review
epic: 22
story: "22.12"
title: "Recursos administrativos e editor lateral sem perda funcional"
---

# Story 22.12 — Recursos administrativos e editor lateral sem perda funcional

## Status

**Ready for Review — implementação e G2 concluídos localmente; publicação não executada.**

## Executor Assignment

```yaml
executor: "@dev"
quality_gate: "@qa"
quality_gate_tools:
  - testes unitários de formulários e read models
  - E2E CRUD em ambiente isolado
  - Axe e revisão de foco/dirty state
  - lint, typecheck, build e budgets
```

**Apoio:** `@ux-design-expert` para densidade/editor e `@architect` para compatibilidade dos contratos administrativos.

## Story

**Como** pessoa administradora da RH Cursos,
**quero** listar, buscar, filtrar e editar Cursos, Turmas, Alunos e Instrutores no novo layout,
**para** trabalhar com a identidade RH sem perder campos, validações, relações, ações ou persistência já disponíveis.

## Contexto e valor

O editor lateral da referência é uma composição visual, não um formulário completo. Esta story adapta o recurso administrativo compartilhado aos módulos Cursos, Turmas, Alunos e Instrutores, mantendo a configuração, os formulários e os contratos atuais como autoridade. Nenhum campo pode ser removido para caber no protótipo.

## Dependências e fontes

- **Bloqueante:** Story 22.11 concluída e shell validado.
- Equivalência e limites do editor: [`docs/design-system/decisoes-e-equivalencia-identidade-rh.md`](../design-system/decisoes-e-equivalencia-identidade-rh.md).
- Matriz administrativa por módulo: [`docs/design-system/matriz-superficies-identidade-rh.md`](../design-system/matriz-superficies-identidade-rh.md).
- Contrato de componentes/formulários: [`docs/design-system/DESIGN.md`](../design-system/DESIGN.md).
- Gates e ambiente isolado: [`docs/architecture/plano-implementacao-identidade-rh-2026-10.md`](../architecture/plano-implementacao-identidade-rh-2026-10.md) e [`docs/guides/e2e-isolated-supabase-ci.md`](../guides/e2e-isolated-supabase-ci.md).

## Acceptance Criteria

1. **Quatro recursos preservados integralmente**
   - `/admin/cursos`, `/admin/turmas`, `/admin/alunos` e `/admin/instrutores` usam o layout v3 mantendo os campos, relações, validações e ações atuais.
   - A lista de campos é derivada das configs/schemas/formulários existentes e registrada por módulo antes da alteração.
   - A fração de campos visível no protótipo não limita a implementação real.

2. **Tabela, busca, filtros, seleção e paginação equivalentes**
   - Busca, filtros, ordenação quando existente, paginação, seleção e contagem operam sobre o mesmo domínio/read model atual.
   - Alterar página não apaga filtros aplicados; loading, vazio, indisponível e erro são distinguíveis.
   - Tabela usa scroll interno acessível em viewport estreita, sem overflow de página.

3. **Ações e exportação preservadas**
   - Criar, visualizar, editar, excluir e demais ações aparecem somente quando já autorizadas pelo contrato/papel.
   - Exportação CSV preserva seleção/filtros, encoding e neutralização de fórmulas existentes.
   - Nenhuma ação demonstrativa executa mutação ou exibe sucesso sem resposta real.

4. **Editor lateral completo e resiliente**
   - O editor apresenta todos os campos atuais do registro, inclusive campos condicionais, módulos, mídia, modalidade, vínculos e conteúdo quando aplicáveis.
   - Dados controlados sobrevivem a rerenders, troca de seção e erros de validação; salvar usa a integração existente.
   - Fechar com alterações pendentes mantém a proteção vigente; Escape, foco preso/restaurado e retorno ao acionador são testados.

5. **Semânticas específicas não são misturadas**
   - Curso e turma permanecem entidades distintas; editar turma não modifica curso por inferência visual.
   - Capacidade indefinida não vira “lotado” e ocupação usa a fonte contratual.
   - Dados privados de aluno e relações de instrutor mantêm escopo e autorização atuais.

6. **Persistência e feedback verdadeiros**
   - Sucesso só é anunciado após resposta de persistência real; erro mantém os dados digitados e oferece correção/retry seguro.
   - Double submit é impedido e estados `idle/saving/saved/error` têm rótulo acessível.
   - Testes de escrita usam somente ambiente aprovado por `tests/helpers/safe-writable-env.ts`; produção não recebe CRUD de validação.

7. **Compatibilidade do recurso compartilhado**
   - `AdminResourcePage`, reexport da feature, configs e form fields mantêm suas APIs públicas e consumidores existentes.
   - Mudança visual não altera endpoints, payloads, IDs, enums ou transições de domínio.
   - 22.14–22.16 podem reutilizar a base sem duplicar o recurso genérico.

8. **Acessibilidade e responsividade**
   - Labels, descrições, erros, required, grupos e relações de formulário são programáticas.
   - Teclado, foco, zoom 200%, targets e leitores de tela cobrem lista, menu de ações, editor e confirmação destrutiva.
   - 375/768/1440 px suportam conteúdo longo, muitos campos e tabelas sem perda de informação necessária.

9. **Exclusão estrita da LP Departamento Pessoal do Zero**
   - Os dois prefixos protegidos não são lidos, alterados, importados, testados ou capturados.
   - Nenhum token/default global é alterado para acomodar os recursos administrativos.
   - Qualquer impacto indireto potencial bloqueia a story até escopo específico autorizado.

10. **G2 e limites de entrega**
    - Unit, integração isolada, E2E focado, Axe, lint, typecheck, build, DS e budgets passam no mesmo SHA.
    - Sem novo backend, schema, RLS, RBAC, dependência, publicação, push, PR ou deploy.

## Tasks / Subtasks

- [x] **1. Inventariar contratos por recurso** (AC: 1, 5, 7)
  - [x] Registrar campos, ações, filtros, read models, endpoints e testes dos quatro recursos.
  - [x] Preservar campos existentes além da representação do protótipo.
  - [x] Manter a API pública do recurso genérico e configs.

- [x] **2. Adaptar lista e ferramentas** (AC: 2, 3, 8)
  - [x] Manter primitivas v3 em toolbar, filtros, tabela e paginação.
  - [x] Preservar filtro/página e exportação CSV neutralizada.
  - [x] Completar distinção visual de loading, indisponível e erro de leitura no G2.

- [x] **3. Adaptar editor lateral e formulários** (AC: 4, 5, 6)
  - [x] Preservar todos os campos existentes em seções responsivas.
  - [x] Preservar validação, dados controlados e mensagens.
  - [x] Adicionar proteção de dirty state para reload/link e manter proteção do diálogo.

- [x] **4. Provar persistência e compatibilidade** (AC: 3, 6, 7)
  - [x] Executar unitários de configs, UI e falhas assíncronas.
  - [x] Aguardar exclusão, impedir ação concorrente e conservar detalhe/dados em falha.
  - [x] Confirmar ausência de mudança em endpoint/payload para os quatro recursos.

- [x] **5. Executar G2 e revisão humana** (AC: 8, 9, 10)
  - [x] Revisar quatro módulos em 375/768/1440 px e zoom 200%.
  - [x] Rodar teclado, Axe, foco, contraste e conteúdo extremo.
  - [x] Auditar diff/File List e registrar os gates parciais.

## Dev Notes

- `src/features/admin/resources/admin-resource-page.tsx` é fachada/reexport; a implementação histórica permanece em `src/views/admin/AdminResourcePage.tsx`. Não mover camadas durante o reskin.
- `src/lib/admin-resource-configs.tsx` e `src/lib/admin-form-validation.ts` são fontes de contrato; o protótipo não as substitui.
- Use role-based selectors nos testes de combobox e mantenha campos controlados para conteúdo que precisa sobreviver a rerenders.
- Mudanças no recurso genérico devem ser sequenciais antes de 22.14–22.16.

## Testing

1. **Unitário:** configs, colunas, filtros, paginação, formulários, validação, payloads e CSV seguro.
2. **Integração isolada:** criar/editar/excluir conforme contratos atuais; falha/retry/double submit; dados privados preservados.
3. **E2E focado:** Cursos, Turmas, Alunos e Instrutores com ações reais no ambiente seguro.
4. **Interação/a11y:** teclado, foco, Escape, dirty state, dialogs destrutivos, labels/erros e anúncios.
5. **Responsividade:** tabela com scroll interno e editor em 375/768/1440 px e zoom 200%.
6. **Guarda da LP:** diff e allowlist sem navegar, importar ou capturar a LP.
7. **Gates:** `git diff --check`, `npm run validate-design-system`, `npm run lint`, `npm run typecheck`, `npm run test:unit`, Playwright focado via `scripts/run-playwright.mjs`, `npm run build`, `npm run css:check` e `npm run bundle:check`.

## 🤖 CodeRabbit Integration

> **CodeRabbit Integration**: Disabled
>
> A revisão fica com QA, UX, arquitetura e gates locais porque a integração não está habilitada no core config.

## File List inicial

### Criado nesta preparação

- `docs/stories/2026-10-08-epic22-story12-recursos-admin-editor-lateral.md`

### Alvos previstos para a implementação da story

- `src/features/admin/resources/admin-resource-page.tsx`
- `src/views/admin/AdminResourcePage.tsx`
- `src/lib/admin-resource-configs.tsx`
- `src/components/admin/form-fields.tsx`
- `src/lib/admin-form-validation.ts`
- `app/admin/cursos/page.tsx`
- `app/admin/turmas/page.tsx`
- `app/admin/alunos/page.tsx`
- `app/admin/instrutores/page.tsx`
- Testes unitários/E2E diretamente correspondentes aos quatro recursos e ao ambiente isolado.

### Fora do File List e proibido

- `src/features/public/landing-pages/departamento-pessoal-do-zero/**`
- `app/lp/departamento-pessoal-do-zero/**`
- APIs, schema, migrations, RLS, produção e workflows de release.

O File List final deve conter somente arquivos realmente alterados e justificar qualquer alvo adicional.

## Definition of Done

- [x] Story 22.11 concluída e evidência do shell referenciada.
- [x] AC1–AC10 evidenciados no mesmo SHA.
- [x] Quatro recursos mantêm inventário integral de campos/ações e capacidades explícitas.
- [x] Editor lateral, CSV, foco, dirty state e estados não felizes aprovados no G2 completo.
- [x] Nenhuma leitura/alteração/captura da LP protegida neste lote.
- [x] File List final atualizado; 22.14, 22.15 e 22.16 reutilizam o recurso genérico.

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

- Recursos administrativos mantêm campos, capacidades, CSV neutralizado, dirty state, exclusão assíncrona e contexto em falhas.
- O G2 de superfície e o G3 integrado foram concluídos sobre o candidato manifestado, sem acessar os prefixos protegidos e sem ação remota.

### File List

- `src/views/admin/AdminResourcePage.tsx`
- `src/lib/admin-resource-configs.tsx`
- `src/__tests__/views/admin-resource-instructors-leads.test.tsx`
- `src/__tests__/lib/admin-resource-configs.test.ts`
- `docs/stories/2026-10-08-epic22-story12-recursos-admin-editor-lateral.md`

## QA Results

**PASS local / Ready for Review.** A revisão de superfície está em `docs/qa/epic22-admin-visual-review-2026-10-08.md`; o fechamento integrado está em `docs/qa/epic22-g3-identidade-rh.md`. Build, budgets, E2E, Storybook, Axe, responsividade e contratos aplicáveis passaram. Zoom nativo e leitor de tela nativo não foram executados separadamente; o gate registrou reflow equivalente a 200%, sem declarar certificação WCAG ou release.

## Change Log

| Data | Versão | Descrição | Autor |
|---|---:|---|---|
| 2026-10-08 | 0.1 | Story formal criada para recursos administrativos, editor lateral, persistência e equivalência integral de campos. | @sm (River) |
| 2026-10-08 | 0.2 | Recurso compartilhado com capacidades explícitas, dirty guard e operações destrutivas assíncronas resilientes. G2 pendente. | @dev (Codex) |
| 2026-10-08 | 1.0 | Implementação, G2 e regressão integrada concluídos localmente; story promovida a Ready for Review. | @dev / @qa (Codex) |
