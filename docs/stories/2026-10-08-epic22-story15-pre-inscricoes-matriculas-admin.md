---
status: Ready for Review
epic: 22
story: "22.15"
title: "Pré-inscrições e matrículas administrativas"
---

# Story 22.15 — Pré-inscrições e matrículas administrativas

## Status

**Ready for Review — implementação e G2 concluídos localmente; publicação não executada.**

## Executor Assignment

```yaml
executor: "@dev"
quality_gate: "@qa"
quality_gate_tools:
  - testes unitários de read models e formulários
  - contratos de API e integração isolada
  - E2E administrativo focado
  - Axe, lint, typecheck e build
```

**Apoio:** `@architect` para fronteiras transacionais e `@po` para semântica de matrícula/pagamento.

## Story

**Como** pessoa administradora,
**quero** consultar e operar pré-inscrições e matrículas no novo layout,
**para** manter participante, pagador, turma, matrícula e pagamento corretamente separados e persistidos pelos contratos atuais.

## Contexto e valor

Esta é uma superfície de alto risco por reunir dados pessoais e estados transacionais. O redesign adapta lista, contexto e edição autorizada sem alterar a API de enrollment, read models, regras de persistência ou autorização. A confirmação de matrícula não afirma pagamento; o contexto protegido continua somente leitura onde o contrato assim determina.

## Dependências e fontes

- **Bloqueantes:** Stories 22.12 e 22.13 concluídas.
- Semântica e omissões do G0: [`docs/design-system/decisoes-e-equivalencia-identidade-rh.md`](../design-system/decisoes-e-equivalencia-identidade-rh.md).
- Requisitos do módulo: [`docs/design-system/matriz-superficies-identidade-rh.md`](../design-system/matriz-superficies-identidade-rh.md).
- Dados, RBAC e escrita isolada: [`docs/architecture/plano-implementacao-identidade-rh-2026-10.md`](../architecture/plano-implementacao-identidade-rh-2026-10.md).
- Contrato de estados/formulários: [`docs/design-system/DESIGN.md`](../design-system/DESIGN.md).

## Acceptance Criteria

1. **Participante e pagador/responsável permanecem distintos**
   - Campos, rótulos e resumo preservam identidades e responsabilidades do contrato atual.
   - Ausência de pagador separado não causa cópia silenciosa ou dado inventado.
   - Dados privados aparecem somente para papel/contexto autorizado.

2. **Estados de pré-inscrição, matrícula e pagamento independentes**
   - Status e transições usam enums/read models atuais e são apresentados separadamente.
   - Matrícula confirmada nunca é rotulada como pagamento recebido sem evidência específica.
   - Realização da turma, ocupação e pagamento não são derivados um do outro pela interface.

3. **Contexto protegido somente leitura preservado**
   - IDs, curso, turma, origem e demais campos protegidos permanecem somente leitura quando o contrato atual exige.
   - A composição v3 deixa claro o que é informativo e o que é editável.
   - Nenhum campo é habilitado apenas porque aparece editável no protótipo.

4. **Lista, busca, filtros e ações equivalentes**
   - Busca, filtros, paginação, seleção, detalhe e ações existentes operam sobre os mesmos read models.
   - Alterar página preserva filtros; loading, vazio, parcial, indisponível e erro são distintos.
   - Prioridade financeira só aparece com campo/regra real; caso contrário, é omitida.

5. **Persistência transacional preservada**
   - Mutação usa endpoints e fluxo transacional existentes, com validação e autorização atuais.
   - Double submit é impedido; erro conserva o formulário/contexto e oferece retry seguro.
   - Sucesso só é anunciado após resposta real, sem inserir status local fictício.

6. **API, read models e privacidade intactos**
   - Nenhum payload, endpoint, schema, RLS/RBAC, enum ou transição é alterado por necessidade visual.
   - Logs, fixtures e snapshots não expõem PII adicional.
   - Produção não recebe CRUD/pagamento de teste; escrita usa ambiente isolado aprovado.

7. **Acessibilidade e responsividade**
   - Tabela, filtros, detalhe/editor, confirmações e feedback são operáveis por teclado e têm foco/nome/erro acessíveis.
   - 375/768/1440 px e zoom 200% preservam todos os campos e usam scroll interno identificado quando necessário.
   - Status não depende apenas de cor; Axe A/AA e revisão humana cobrem os fluxos.

8. **Exclusão estrita da LP Departamento Pessoal do Zero**
   - Nenhum arquivo nos dois prefixos protegidos é lido, alterado, testado ou capturado.
   - Nenhuma rota/fixture da campanha é usada para testar enrollment desta story.
   - Se um contrato for compartilhado, a prova ocorre pelos módulos autorizados, sem abrir a LP.

9. **G2 e limites de entrega**
   - Unit, contratos de API, integração/E2E isolada, Axe, lint, typecheck, build, DS e budgets passam no mesmo SHA.
   - Não há novo gateway de pagamento, cobrança, schema, push, PR, deploy ou publicação.

## Tasks / Subtasks

- [x] **1. Inventariar contratos e campos** (AC: 1, 2, 3, 6)
  - [x] Mapear participante, ausência de pagador distinto, curso, turma, inscrição e pagamento.
  - [x] Registrar campos editáveis e somente leitura por contrato.
  - [x] Mapear ações reais e omitir prioridade financeira sem fonte.

- [x] **2. Adaptar lista e contexto v3** (AC: 2, 3, 4, 7)
  - [x] Reutilizar o recurso genérico sem perder filtros/paginação/detalhe.
  - [x] Separar status da inscrição, status do pagamento, forma e valor pago.
  - [x] Completar estados parcial/indisponível/erro em integração.

- [x] **3. Adaptar edição autorizada** (AC: 1, 3, 5)
  - [x] Manter contexto financeiro somente leitura e status da inscrição editável.
  - [x] Reutilizar double-submit guard, dirty state e erro resiliente do recurso.
  - [x] Não inferir pagamento a partir de matrícula ou preço de curso/turma.

- [x] **4. Provar contratos e integração isolada** (AC: 2, 5, 6)
  - [x] Executar unitários/read models e testes de contrato da API.
  - [x] Validar mutações no ambiente aprovado por `safe-writable-env`.
  - [x] Testar falha transacional de escrita; 401/403 de leitura já permanecem cobertos.

- [x] **5. Executar G2** (AC: 7, 8, 9)
  - [x] Rodar E2E administrativo, Axe e responsividade.
  - [x] Auditar campos financeiros e fixtures sem adicionar PII.
  - [x] Confirmar ausência de alteração nos prefixos protegidos.

## Dev Notes

- `src/lib/supabase/admin-read-models.ts` e contratos da enrollment API são autoridade; a view não redefine status.
- `src/lib/enrollment-class-resolution.ts` não deve converter ausência em turma/status inventado.
- A prioridade financeira do protótipo é condicional e permanece omitida sem fonte real, conforme G0.
- O checkout público geral é Story 22.10; esta story não o reabre nem usa a LP protegida como fixture.

## Testing

1. **Unitário:** read models, classificação de status, pagador/participante, campos somente leitura e validação.
2. **Contrato/API:** payloads e respostas existentes sem drift; autorização e erros preservados.
3. **Integração isolada:** sucesso/falha/retry/double submit e persistência real em ambiente seguro.
4. **E2E admin:** busca/filtros/paginação/detalhe/edição permitida e acesso negado.
5. **A11y/responsivo:** teclado, foco, labels/erros/status, Axe, 375/768/1440 e zoom 200%.
6. **Privacidade/LP:** sem PII nova e sem leitura/import/browser nos prefixos protegidos.
7. **Gates:** `git diff --check`, `npm run validate-design-system`, `npm run lint`, `npm run typecheck`, `npm run test:unit`, contratos/E2E focados, `npm run build`, `npm run css:check` e `npm run bundle:check`.

## 🤖 CodeRabbit Integration

> **CodeRabbit Integration**: Disabled
>
> A revisão transacional fica com arquitetura, produto e QA, apoiada pelos gates locais.

## File List inicial

### Criado nesta preparação

- `docs/stories/2026-10-08-epic22-story15-pre-inscricoes-matriculas-admin.md`

### Alvos previstos para a implementação da story

- `src/features/admin/resources/admin-resource-page.tsx`
- `src/views/admin/AdminResourcePage.tsx`
- `src/lib/admin-resource-configs.tsx`
- `src/components/admin/form-fields.tsx`
- `src/lib/admin-form-validation.ts`
- `src/lib/supabase/admin-read-models.ts`
- `src/lib/enrollment-class-resolution.ts`
- `app/admin/inscricoes/page.tsx`
- Testes unitários, de contrato e E2E diretamente correspondentes ao módulo de inscrições/matrículas.

### Fora do File List e proibido

- `src/features/public/landing-pages/departamento-pessoal-do-zero/**`
- `app/lp/departamento-pessoal-do-zero/**`
- Novo gateway/cobrança, APIs/schemas/RLS, produção e workflows de release.

## Definition of Done

- [x] Stories 22.12 e 22.13 concluídas e referenciadas.
- [x] AC1–AC9 evidenciados no mesmo SHA.
- [x] Pagador distinto permanece indisponível no schema atual e é comunicado sem invenção.
- [x] Persistência real validada apenas em ambiente isolado e seguro.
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

- Pré-inscrições administrativas separam inscrição, pagamento, forma e valor pago; pagador distinto permanece indisponível e explicitamente comunicado.
- O G2 de superfície e o G3 integrado foram concluídos sobre o candidato manifestado, sem acessar os prefixos protegidos e sem ação remota.

### File List

- `src/types/index.ts`
- `src/lib/contexts/store-types.ts`
- `src/lib/supabase/admin-read-models.ts`
- `src/lib/app-store.tsx`
- `src/lib/admin-resource-configs.tsx`
- `src/views/admin/AdminResourcePage.tsx`
- `src/features/admin/dashboard/model/dashboard-activity.ts`
- `src/features/admin/dashboard/model/dashboard-metrics.ts`
- `tests/fixtures/admin-store.ts`
- `src/__tests__/lib/admin-read-models.test.ts`
- `src/__tests__/app/api/admin-read-models-route.test.ts`
- `src/__tests__/lib/admin-resource-configs.test.ts`
- `src/__tests__/lib/app-store.test.ts`
- `docs/stories/2026-10-08-epic22-story15-pre-inscricoes-matriculas-admin.md`

## QA Results

**PASS local / Ready for Review.** A revisão de superfície está em `docs/qa/epic22-admin-visual-review-2026-10-08.md`; o fechamento integrado está em `docs/qa/epic22-g3-identidade-rh.md`. Build, budgets, E2E, Storybook, Axe, responsividade e contratos aplicáveis passaram. Zoom nativo e leitor de tela nativo não foram executados separadamente; o gate registrou reflow equivalente a 200%, sem declarar certificação WCAG ou release.

## Change Log

| Data | Versão | Descrição | Autor |
|---|---:|---|---|
| 2026-10-08 | 0.1 | Story formal criada para pré-inscrições/matrículas admin, contratos transacionais, privacidade e semântica de pagamento. | @sm (River) |
| 2026-10-08 | 0.2 | Read model de inscrições ampliado com status e valor de pagamento existentes, sem migração e sem inferir preço como pagamento. G2 pendente. | @dev (Codex) |
| 2026-10-08 | 1.0 | Implementação, G2 e regressão integrada concluídos localmente; story promovida a Ready for Review. | @dev / @qa (Codex) |
