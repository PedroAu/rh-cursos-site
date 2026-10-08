---
status: Ready for Review
epic: 22
story: "22.10"
title: "Pré-inscrição e confirmação na identidade RH"
---

# Story 22.10 — Pré-inscrição e confirmação na identidade RH

## Status

**Ready for Review — implementação e G2 concluídos localmente; publicação não executada.**

## Executor Assignment

```yaml
executor: "@dev"
quality_gate: "@qa"
quality_gate_tools:
  - testes de contrato, formulário e API de pré-inscrição
  - E2E com guarda de ambiente isolado
  - Axe, lint, typecheck, unit, build e revisão visual
```

**Apoio:** `@architect` para contrato/transação e `@ux-design-expert` para formulário, resumo e confirmação.

## Story

**Como** pessoa ou organização interessada em uma turma,
**quero** enviar a pré-inscrição e receber uma confirmação fiel ao resultado real,
**para** registrar minha solicitação sem confundir recibo, vaga, matrícula ou pagamento.

## Contexto e valor

Esta story cobre `/cursos/[slug]/checkout` e `/inscricao-confirmada`. Ela preserva o contrato transacional atual, os perfis de solicitante, a turma selecionada e o recibo canônico. O layout nunca converte solicitação em compra nem afirma pagamento/vaga/matrícula.

## Dependências e fontes

- **Bloqueantes:** Story 22.6 (curso/turma/`classId`) e Story 22.9 (identidade/acesso) concluídas.
- Adaptação aprovada do checkout/recibo: [`docs/design-system/decisoes-e-equivalencia-identidade-rh.md`](../design-system/decisoes-e-equivalencia-identidade-rh.md).
- Contratos das rotas e V3/V6: [`docs/design-system/matriz-superficies-identidade-rh.md`](../design-system/matriz-superficies-identidade-rh.md).
- Forms, estados e tokens: [`docs/design-system/DESIGN.md`](../design-system/DESIGN.md).
- Integração segura e gates: [`docs/architecture/plano-implementacao-identidade-rh-2026-10.md`](../architecture/plano-implementacao-identidade-rh-2026-10.md) e [`docs/guides/e2e-isolated-supabase-ci.md`](../guides/e2e-isolated-supabase-ci.md).

## Acceptance Criteria

1. **Contrato de solicitante preservado**
   - Todas as categorias atuais de solicitante, participante e responsável/pagador preservam campos, obrigatoriedade, validação e mapeamento.
   - Participante e pagador/responsável permanecem conceitos distintos; nenhuma reorganização visual perde ou combina dados.
   - Consentimento e dados pessoais seguem o contrato/privacidade atuais.

2. **Turma e oferta válidas**
   - `slug` e `classId` válidos resolvem curso/turma corretos; seleção acessível mostra somente data, modalidade, disponibilidade e preço quando fornecidos pelo contrato.
   - Turma inexistente, encerrada, lotada ou incompatível produz estado/erro vigente sem permitir envio enganoso.
   - Valores ausentes não viram preço, vaga ou prazo inventado.

3. **Envio resiliente e verdadeiro**
   - Submit usa a API/contrato existente, bloqueia double submit e exibe loading sem perder dados.
   - Erro de validação/API/rede preserva entradas e seleção, associa mensagens, move foco quando adequado e oferece retry seguro.
   - Sucesso só ocorre após persistência real e usa o recibo canônico retornado; evento de conversão não dispara antes disso.

4. **Confirmação honesta**
   - `/inscricao-confirmada` apresenta recibo/contexto real quando disponível e ausência honesta quando não existe navegação/recibo válido.
   - Copy obrigatória informa que é solicitação de pré-inscrição e não confirma vaga, matrícula, pagamento ou cobrança.
   - Próximas ações apontam para destinos reais; refresh/deep link não fabrica sucesso.

5. **Identidade, interação e a11y**
   - Checkout usa shell v3, intro curta, formulário dominante e resumo lateral no desktop; mobile mantém resumo acessível antes da ação final ou em disclosure equivalente.
   - Stepper só existe se houver etapas reais e estado persistido; nenhum passo cenográfico.
   - Labels, erro/descrição, radiogroup, checkbox/consentimento, foco, live regions, 375/768/1440, zoom 200%, reduced motion e Axe A/AA passam.

6. **SEO, segurança e privacidade**
   - Checkout permanece `noindex`; canonical/metadata e navegação vigentes são preservados.
   - PII não entra em URL, log, screenshot, fixture visual ou mensagem indevida; autorização/validação da API permanece server-side.
   - Nenhuma alteração de schema, RLS, endpoint, status de matrícula/pagamento ou integração financeira é permitida.

7. **Integração isolada e regressão**
   - Units de formulário/contrato/class resolution/receipt e `checkout.e2e` cobrem categorias, inválida/fechada/lotada, erro, retry, double submit e sucesso.
   - Qualquer escrita E2E exige `tests/helpers/safe-writable-env.ts` aprovado e ambiente isolado; produção recebe zero escrita.
   - Nenhum teste/captura/inventário acessa a LP protegida ou suas rotas de pagamento; snapshots só mudam após diff revisado.
   - Não há push, PR, deploy ou publicação nesta story.

## Tasks / Subtasks

- [x] **1. Congelar contrato e matriz de cenários** (AC: 1, 2, 3, 4, 6)
  - [x] Inventariar categorias/campos/mapeamentos, turma, API, recibo e analytics.
  - [x] Definir inválida/fechada/lotada, falha/retry/double submit e confirmação sem recibo.
- [x] **2. Implementar checkout v3** (AC: 1, 2, 3, 5)
  - [x] Adaptar formulário/resumo sem alterar controlled state, payload ou validação.
  - [x] Preservar `classId`, consentimento, foco, loading, erro e dados após retry.
- [x] **3. Implementar confirmação v3** (AC: 4, 5, 6)
  - [x] Renderizar somente recibo/contexto validado e próxima ação real.
  - [x] Cobrir refresh/deep link/ausência e copy de não confirmação.
- [x] **4. Executar G2 transacional** (AC: 5, 6, 7)
  - [x] Rodar units e E2E somente após guarda do ambiente isolado.
  - [x] Validar Axe/teclado/responsive/visual, noindex, build, budgets e File List.

## Dev Notes

### Regras técnicas extraídas das fontes

- Solicitação de pré-inscrição, matrícula, pagamento e realização de turma são fatos independentes.
- `course-checkout-client.tsx` preserva boundary/shell; `CourseCheckout.tsx` mantém estado/payload; `EnrollmentSuccess` valida recibo/navigation state.
- Não introduzir checkout financeiro/Asaas na jornada pública geral; integrações financeiras da LP estão fora do escopo.
- Escrita contra Supabase só ocorre após a guarda `safe-writable-env`; SKIP por ambiente ausente deve ser registrado como tal, não como aprovação.

### Project Structure Notes

- Rota App Router preserva metadata/noindex e dados; views/features tratam apresentação e form.
- Alteração de endpoint/schema/status ou semântica de recibo exige story própria.

## Testing

1. **Unitário:** todas as categorias/campos, validação, class resolution, payload, erros, receipt/navigation state e confirmação vazia.
2. **Integração/E2E isolado:** válida, inválida, encerrada, lotada, rede/API, retry, double submit e persistência real.
3. **Contrato/segurança:** noindex, PII, API/server validation, participante vs pagador e matrícula vs pagamento.
4. **A11y/visual:** radiogroup, consentimento, foco/error summary/live regions, 375/768/1440, zoom e Axe.
5. **Gates:** DS, lint, typecheck, unit, build, CSS/bundle e E2E allowlisted com guarda comprovada.

## 🤖 CodeRabbit Integration

> **CodeRabbit Integration**: Disabled
>
> A validação será feita por QA, arquitetura, UX e gates locais porque a integração não está habilitada.

## File List inicial

### Criado nesta preparação

- `docs/stories/2026-10-08-epic22-story10-pre-inscricao-confirmacao.md`

### Alvos previstos para a implementação da story

- `app/cursos/[slug]/checkout/page.tsx`
- `src/components/page-clients/course-checkout-client.tsx`
- `src/views/public/CourseCheckout.tsx`
- `app/inscricao-confirmada/page.tsx`
- `src/features/public/enrollment-success/enrollment-success-page.tsx`
- Implementação real de `EnrollmentSuccess` vigente
- Units `pre-enrollment`, `course-checkout-a11y`, `public-pre-enrollment-contract`, `checkout-class-resolution`, `enrollment-success` e API contract aplicáveis
- `tests/checkout.e2e.spec.ts` e jornadas públicas allowlisted

### Fora do File List e proibido

- Prefixos protegidos da LP e suas rotas de pagamento; integração financeira; schema/RLS/migrations; admin; release.

## Definition of Done

- [x] Stories 22.6 e 22.9 concluídas.
- [x] AC1–AC7 evidenciados no mesmo SHA.
- [x] Campos/payload/turma/consentimento/recibo preservados.
- [x] Erro/retry/double submit e escrita isolada comprovados.
- [x] Confirmação não afirma vaga, matrícula ou pagamento.
- [x] A11y, noindex, privacy, responsive e build aprovados.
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

- Pré-inscrição mantém turma, consentimento, retry e proteção contra envio duplo; a confirmação não afirma vaga, matrícula ou pagamento.
- O G2 de superfície e o G3 integrado foram concluídos sobre o candidato manifestado, sem acessar os prefixos protegidos e sem ação remota.

### File List

- `src/lib/router-compat.tsx`
- `src/views/public/CourseCheckout.tsx`
- `src/views/public/EnrollmentSuccess.tsx`
- `src/__tests__/views/public/course-checkout-a11y.test.tsx`
- `src/__tests__/views/public/pre-enrollment.test.tsx`
- `src/__tests__/views/public/enrollment-success.test.tsx`
- `docs/stories/2026-10-08-epic22-story10-pre-inscricao-confirmacao.md`

## QA Results

**PASS local / Ready for Review.** A revisão de superfície está em `docs/qa/epic22-public-portals-visual-review-2026-10-08.md`; o fechamento integrado está em `docs/qa/epic22-g3-identidade-rh.md`. Build, budgets, E2E, Storybook, Axe, responsividade e contratos aplicáveis passaram. Zoom nativo e leitor de tela nativo não foram executados separadamente; o gate registrou reflow equivalente a 200%, sem declarar certificação WCAG ou release.

## Change Log

| Data | Versão | Descrição | Autor |
|---|---:|---|---|
| 2026-10-08 | 0.1 | Story formal criada para pré-inscrição/confirmação v3 com persistência real, ambiente isolado e fatos de domínio separados. | @sm (River) |
| 2026-10-08 | 1.0 | Implementação, G2 e regressão integrada concluídos localmente; story promovida a Ready for Review. | @dev / @qa (Codex) |
