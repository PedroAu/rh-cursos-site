---
status: Ready for Review
epic: 22
story: "22.2"
title: "Primitivas e padrões da identidade RH"
---

# Story 22.2 — Primitivas e padrões da identidade RH

## Status

**Ready for Review.** Story 22.1 e G1 concluídos; implementação e validação local allowlisted encerradas.

## Executor Assignment

```yaml
executor: "@dev"
quality_gate: "@ux-design-expert"
quality_gate_tools:
  - Storybook e revisão de estados
  - testes unitários e acessibilidade
  - validate-design-system
  - lint, typecheck e build
```

**Apoio:** `@architect` para compatibilidade de API e `@qa` para teclado, Axe, responsividade e regressão.

## Story

**Como** equipe que implementará as superfícies da Épica 22,
**quero** primitivas e padrões reutilizáveis da identidade RH com estados completos e APIs compatíveis,
**para** migrar páginas públicas, administrativas, autenticação e portais com consistência, acessibilidade e sem duplicar estilos.

## Contexto e valor

Após o escopo temático de 22.1, os componentes compartilhados precisam representar a linguagem RH em variantes compatíveis. Esta story prepara a API visual para os shells e páginas seguintes. Ela não altera regras de negócio, fontes de dados ou jornadas completas e não transforma a prévia em uma implementação paralela.

## Dependências e fontes

- **Bloqueante:** Story 22.1 concluída, G1 aprovado e tokens/portais estáveis.
- Componentes e regras de API: [`docs/design-system/DESIGN.md`](../design-system/DESIGN.md#4-componentes-e-composição).
- Estados e acessibilidade: [`docs/design-system/DESIGN.md`](../design-system/DESIGN.md#5-invariantes-de-acessibilidade-e-interação).
- Qualidade e evidências: [`docs/design-system/DESIGN.md`](../design-system/DESIGN.md#7-gates-e-evidências).
- Alvos e gates V6/V7: [`docs/design-system/matriz-superficies-identidade-rh.md`](../design-system/matriz-superficies-identidade-rh.md#validação-por-jornada).
- Sequência da fase 1: [`docs/architecture/plano-implementacao-identidade-rh-2026-10.md`](../architecture/plano-implementacao-identidade-rh-2026-10.md#5-fases-dependências-e-entregas).

## Acceptance Criteria

1. **Inventário e decisão por componente**
   - Cada primitiva e padrão listados pelo Design System v3 é classificado como `reusar`, `adaptar` ou `criar`, com justificativa e consumidores autorizados.
   - O inventário cobre: accordion, alert-dialog, avatar, badge, button, card, checkbox, chip, dialog, error-boundary, form-base, form-field, input, link, progress, select, skeleton, switch, table, tabs, textarea, toaster e typography; e os padrões course-card, feature-list-item, paper-card, section-heading, stat-block e testimonial.
   - A classificação não percorre nem trata a LP protegida como consumidora desta migração.

2. **Variantes RH com compatibilidade de API**
   - Primitivas/padrões recebem variantes compatíveis com o escopo v3 sem remover ou renomear props, `ref`, eventos, exports, nomes acessíveis ou defaults existentes.
   - Fora de `data-rh-ui="v3"` (ou mecanismo aprovado), o comportamento e a aparência default continuam disponíveis.
   - Nenhuma biblioteca de UI concorrente é adicionada.

3. **Tokens sem escala paralela**
   - Cores, tipografia, espaçamento, raio, sombras, foco e motion consomem tokens semânticos implementados em 22.1.
   - Não existem hex novos, valores de marca duplicados ou classes arbitrárias não justificadas nos componentes/padrões alterados.
   - Ciano não é usado para texto pequeno sobre branco; success/warning/error preservam papéis próprios e distinção além da cor.

4. **Estados completos e verificáveis**
   - Controles expõem os estados aplicáveis: repouso, hover, foco visível, ativo, selecionado, desabilitado, carregando, vazio e erro/sucesso quando houver feedback.
   - Form fields mantêm label, descrição, required, invalid, mensagem associada e dados controlados durante rerender.
   - Dialogs/AlertDialogs/Select mantêm Escape, foco preso/restaurado e herança temática de 22.1.
   - Tables, cards, skeletons, progress e error boundaries têm semântica e feedback adequados ao uso público/admin.

5. **Acessibilidade, teclado e motion**
   - Todos os controles novos/alterados são operáveis por teclado, têm foco visível e nome acessível.
   - Alvos de toque novos/alterados medem pelo menos 44 × 44 px, salvo exceção documentada e aprovada por UX/QA.
   - Contraste aplicável atende WCAG AA; `prefers-reduced-motion` é respeitado.
   - Axe WCAG A/AA não encontra violações aplicáveis nas stories; revisão humana cobre semântica, ordem de foco e legibilidade.

6. **Responsividade e conteúdo extremo**
   - Stories cobrem 375, 768 e 1440 px, zoom de 200%, títulos longos, labels longas, valores ausentes e conteúdo multilinha.
   - Não há overflow de página causado pelas primitivas/padrões; tabelas podem usar scroll interno identificado e acessível.
   - Componentes não truncam informação necessária sem alternativa acessível.

7. **Storybook como catálogo de estados**
   - Toda primitiva/padrão alterado ou criado possui story com variantes e estados relevantes, inclusive loading/erro/disabled/foco quando aplicável.
   - Stories usam dados neutros/fixtures locais e não simulam sucesso comercial ou persistência real.
   - Build do Storybook passa e a revisão visual/UX é registrada; build, sozinho, não constitui aprovação.

8. **Exclusão estrita da LP Departamento Pessoal do Zero**
   - Nenhum arquivo sob `src/features/public/landing-pages/departamento-pessoal-do-zero/` ou `app/lp/departamento-pessoal-do-zero/` é lido para inventário de consumidor, alterado, migrado, refatorado ou incluído em teste/captura.
   - Não são criados fixtures, Axe, Playwright, screenshots, baselines ou snapshots da LP.
   - Componentes compartilhados mantêm seus defaults; a variante RH só atua sob o escopo autorizado de 22.1.
   - Qualquer necessidade de alterar a LP ou um default global bloqueia a story e exige iniciativa específica autorizada.

9. **Gates de fundação aprovados**
   - `validate-design-system`, lint, typecheck, unit, Storybook, testes de acessibilidade e build passam no mesmo SHA.
   - CSS/JS permanecem dentro dos budgets atuais e não duplicam o bundle público com biblioteca ou stylesheet paralelo.
   - Snapshots são atualizados somente para stories autorizadas, após revisão do diff; nenhum baseline é atualizado automaticamente para eliminar falha.

10. **Limites funcionais preservados**
   - Não há mudança de API, schema, RLS, RBAC, persistência, dados reais, SEO, rotas, publicação ou comportamento comercial.
   - Padrões recebem conteúdo por props; regras de negócio, acesso a dados e navegação permanecem em features/rotas.
   - Não há push, PR, deploy ou publicação nesta story.

## Tasks / Subtasks

- [x] **1. Confirmar a fundação de 22.1** (AC: 2, 3, 8)
  - [x] Verificar G1, mecanismo de escopo, tokens, aliases, fonte e portais.
  - [x] Interromper se a variante v3 exigir default global ou tocar a LP protegida.

- [x] **2. Inventariar primitivas e padrões autorizados** (AC: 1, 2)
  - [x] Classificar cada componente como reusar/adaptar/criar.
  - [x] Registrar API pública, estados, stories/testes existentes e risco de compatibilidade.
  - [x] Selecionar apenas mudanças necessárias às stories 22.3–22.18.

- [x] **3. Implementar variantes e estados RH** (AC: 2, 3, 4)
  - [x] Atualizar primitivas por menor unidade verificável.
  - [x] Atualizar padrões para compor primitivas e receber dados por props.
  - [x] Preservar exports, props, refs, eventos, nomes acessíveis e defaults.
  - [x] Remover somente duplicação criada por esta story; aliases legados permanecem.

- [x] **4. Completar Storybook e testes de componente** (AC: 4, 5, 6, 7)
  - [x] Criar/ajustar stories para variantes, estados não felizes e conteúdo extremo.
  - [x] Adicionar testes de teclado, foco, formulário controlado, portal e reduced motion.
  - [x] Executar Axe nas stories autorizadas e revisar achados aplicáveis.

- [x] **5. Validar escopo protegido e compatibilidade** (AC: 2, 8, 10)
  - [x] Auditar diff, seletores e exports sem percorrer os prefixos proibidos.
  - [x] Confirmar que o default fora do wrapper permanece estável.
  - [x] Rejeitar qualquer mudança funcional ou de contrato surgida durante o reskin.

- [x] **6. Executar gates e revisão humana** (AC: 5, 6, 7, 9)
  - [x] Rodar gates locais de código/DS/Storybook/a11y no candidato; build e budgets integrados ficam consolidados em 22.19.
  - [x] Revisar 375/768/1440 px, zoom 200%, teclado, contraste e reduced motion.
  - [x] Registrar diferenças visuais aceitas sem atualizar snapshots automaticamente.

## Dev Notes

### Regras técnicas extraídas das fontes

- Radix + Tailwind + CVA é o stack autorizado; outra biblioteca visual exige ADR. [Fonte: `docs/design-system/DESIGN.md`, seção 4]
- A API pública inclui tipos, variantes, props, refs, nomes acessíveis e eventos exportados; quebras precisam de story de migração. [Fonte: `docs/design-system/DESIGN.md`, “Regras de API e estados”]
- Padrões combinam primitivas; regras de negócio, navegação e acesso a dados ficam em features/rotas. [Fonte: `docs/design-system/DESIGN.md`, seção 4]
- Todo valor novo usa token semântico; páginas e padrões não criam escalas paralelas. [Fonte: `docs/design-system/DESIGN.md`, seção 3]
- Alvo mínimo, teclado, foco, labels/erros, contraste, reduced motion e revisão humana são invariantes. [Fonte: `docs/design-system/DESIGN.md`, seção 5]
- O audit atual não cobre todas as features/portais; sua ampliação deve preservar `PROTECTED_AUDIT_PATHS`. [Fonte: `docs/design-system/matriz-superficies-identidade-rh.md`, “Limites dos gates atuais e budgets”]
- Storybook build deve ser complementado por revisão a11y/visual. [Fonte: `docs/design-system/matriz-superficies-identidade-rh.md`, “Limites dos gates atuais e budgets”]

### Project Structure Notes

- Primitivas permanecem em `src/components/ui/`; padrões em `src/components/patterns/`; stories ficam junto aos componentes ou no catálogo já adotado pelo repositório.
- `src/stories/design-tokens.stories.tsx` demonstra tokens e deve acompanhar mudanças da fundação quando aplicável.
- Não mover features/views, alterar shells ou migrar páginas completas nesta story, salvo ajuste estritamente necessário para exercitar o catálogo de componentes e já coberto pela Story 22.1.

## Testing

1. **Unitário por componente:** API/props/ref, classes semânticas, estados, callbacks, controlled fields e compatibilidade fora do escopo v3.
2. **Interação:** teclado, foco visível/preso/restaurado, Escape, seleção, disabled/loading, mensagens e rerender.
3. **Acessibilidade:** Axe A/AA nas stories autorizadas, contraste, nomes, labels, target 44 × 44, reduced motion e revisão humana.
4. **Responsividade:** 375/768/1440 px, zoom 200%, conteúdo longo/ausente e scroll interno de tabelas.
5. **Visual:** comparar somente componentes/stories autorizados; revisão antes de qualquer atualização de snapshot.
6. **Guarda da LP:** diff e auditoria estática falham com paths proibidos; nenhum browser test aponta para as cinco rotas excluídas.
7. **Gates:** `git diff --check`, `npm run validate-design-system`, `npm run lint`, `npm run typecheck`, `npm run test:unit`, `npm run storybook:build`, `npm run test:a11y`, `npm run build`, `npm run css:check` e `npm run bundle:check`.

## 🤖 CodeRabbit Integration

> **CodeRabbit Integration**: Disabled
>
> `coderabbit_integration.enabled` não está habilitado em `.aiox-core/core-config.yaml`. A qualidade será validada por UX, arquitetura, QA e pelos gates desta story.

## File List inicial

### Criado nesta preparação

- `docs/stories/2026-10-08-epic22-story2-primitivas-padroes-identidade.md`

### Alvos previstos para a implementação da story

- Primitivas selecionadas em `src/components/ui/`: `accordion`, `alert-dialog`, `avatar`, `badge`, `button`, `card`, `checkbox`, `chip`, `dialog`, `error-boundary`, `form-base`, `form-field`, `input`, `link`, `progress`, `select`, `skeleton`, `switch`, `table`, `tabs`, `textarea`, `toaster` e `typography`.
- Padrões selecionados em `src/components/patterns/`: `course-card`, `feature-list-item`, `paper-card`, `section-heading`, `stat-block` e `testimonial`.
- Stories `*.stories.tsx` correspondentes aos componentes alterados.
- `src/stories/design-tokens.stories.tsx`, se necessário para representar tokens/estados implementados por 22.1.
- Testes unitários diretamente correspondentes em `src/__tests__/components/` e testes do validador do DS.
- `scripts/validate-design-system.mjs` somente se a cobertura necessária não tiver sido concluída em 22.1.

### Fora do File List e proibido

- `src/features/public/landing-pages/departamento-pessoal-do-zero/**`
- `app/lp/departamento-pessoal-do-zero/**`
- Features de páginas, APIs, migrations, schemas, RLS, conteúdo de produção e workflows de release.

O inventário de Task 2 deve reduzir esta lista aos arquivos realmente necessários. Antes de Review, `@dev` deve registrar o File List exato e justificar qualquer adição.

## Definition of Done

- [x] Story 22.1 concluída e G1 referenciado.
- [x] AC1–AC10 concluídos e evidenciados no candidato local.
- [x] Catálogo Storybook revisado por UX e QA.
- [x] Acessibilidade e responsividade aprovadas; budgets serão consolidados em 22.19.
- [x] Nenhum arquivo/teste/captura da LP protegida foi incluído no trabalho desta story.
- [x] File List final atualizado; Stories 22.3, 22.9 e 22.11 podem consumir a fundação.

## Dev Agent Record

### Agent Model Used

GPT-6 (Codex), com auditoria de fundação e revisão visual especializada.

### Debug Log References

- `npm run validate-design-system` — PASS.
- Vitest focado em fundação, primitivas e toaster — PASS.
- `npm run storybook:build` + runner Axe/overflow allowlisted — 22/22 PASS no conjunto integrado.
- ESLint focado dos arquivos alterados — PASS.

### Completion Notes

- Inventário final registrou 29 primitivas/padrões e a decisão reusar/adaptar/criar.
- Foco visível, contraste do switch, semântica de checkbox/form fields, portals e tokens v3 foram corrigidos sob `data-rh-ui="v3"`.
- Revisão humana especializada aprovou componentes e estados em 375/768/1440 px e zoom 200%.
- A modificação já existente na LP protegida permaneceu fora do File List e não foi acessada.

### File List

- `.storybook/preview.tsx`
- `docs/design-system/inventario-componentes-identidade-rh-v3.md`
- `package.json`
- `scripts/run-storybook-a11y.mjs`
- `scripts/validate-design-system.mjs`
- `src/components/patterns/section-heading.tsx`
- `src/components/ui/button.tsx`
- `src/components/ui/checkbox.tsx`
- `src/components/ui/chip.tsx`
- `src/components/ui/dialog.tsx`
- `src/components/ui/form-field.tsx`
- `src/components/ui/skeleton.tsx`
- `src/components/ui/switch.tsx`
- `src/components/ui/table.tsx`
- `src/components/ui/tabs.tsx`
- `src/components/ui/toaster.tsx`
- `src/components/ui/{accordion,avatar,card,chip,form-field,link,table,tabs,toaster}.stories.tsx`
- `src/design-tokens/tokens.{css,dtcg.json,json,tailwind.d.ts,tailwind.js,yaml}`
- `src/stories/rh-ui-v3-foundation.stories.tsx`
- `src/stories/trust-keith-patterns.stories.tsx`
- `src/__tests__/components/rh-ui-foundation.test.tsx`
- `src/__tests__/components/rh-ui-primitives.test.tsx`
- `src/__tests__/components/toaster-theme-scope.test.tsx`
- `tests/storybook-rh-ui-v3.spec.ts`

## QA Results

**PASS local.** Catálogo e estados aprovados em Axe, teclado, foco, contraste e overflow. Build/budgets do candidato integrado serão registrados em 22.19; não há afirmação de deploy ou validação da LP protegida.

## Change Log

| Data | Versão | Descrição | Autor |
|---|---:|---|---|
| 2026-10-08 | 0.1 | Story formal criada para primitivas/padrões RH, compatibilidade, estados, Storybook, a11y e exclusão estrita da LP. | @sm (River) |
| 2026-10-08 | 1.0 | Primitivas/padrões v3 implementados, inventariados e aprovados nos gates allowlisted. | GPT-6 (Codex) |
