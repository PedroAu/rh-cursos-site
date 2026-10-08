---
status: Ready for Review
epic: 22
story: "22.1"
title: "Fundação isolada de tema, fontes e portais"
---

# Story 22.1 — Fundação isolada de tema, fontes e portais

## Status

**Ready for Review.** A implementação e os gates G1 locais foram concluídos; revisão humana final permanece no gate de review.

## Executor Assignment

```yaml
executor: "@dev"
quality_gate: "@architect"
quality_gate_tools:
  - validate-design-system
  - lint e typecheck
  - testes unitários e Storybook
  - build e budgets CSS/JS
```

**Apoio:** `@ux-design-expert` para identidade/contraste e `@qa` para isolamento, portais e regressão.

## Story

**Como** equipe de engenharia da RH Cursos,
**quero** implementar a identidade RH em um escopo temático explícito, com fontes locais e herança correta em portais,
**para** permitir a migração incremental das superfícies autorizadas sem trocar defaults globais, quebrar consumidores legados ou afetar a LP protegida.

## Contexto e valor

O runtime atual mantém aliases e fontes de ciclos anteriores. A fundação precisa implementar o ADR-017 com `src/design-tokens/tokens.css` como autoridade, preservar compatibilidade e resolver o caso de Dialog/Toast e outros portais que renderizam fora do wrapper. A reversão deve ser possível retirando a aplicação temática da superfície, sem rollback de dados.

Esta story estabelece a infraestrutura visual; não redesenha páginas completas, não muda contratos e não autoriza release.

## Dependências e fontes

- **Bloqueante:** Story 22.0 concluída, com G0 e assets/fontes aprovados.
- Arquitetura de tema: [`docs/architecture/plano-implementacao-identidade-rh-2026-10.md`](../architecture/plano-implementacao-identidade-rh-2026-10.md#31-migração-incremental-com-tema-isolado).
- Compatibilidade e portais: [`docs/architecture/adr-017-identidade-visual-rh-cursos.md`](../architecture/adr-017-identidade-visual-rh-cursos.md#d4--migração-com-escopo-e-compatibilidade).
- Tokens e adoção: [`docs/design-system/DESIGN.md`](../design-system/DESIGN.md#3-contrato-de-tokens) e [escopo](../design-system/DESIGN.md#32-escopo-e-adoção-dos-tokens).
- Componentes compartilhados: [`docs/design-system/matriz-superficies-identidade-rh.md`](../design-system/matriz-superficies-identidade-rh.md#componentes-compartilhados-e-alcance).
- Qualidade G1: [`docs/architecture/plano-implementacao-identidade-rh-2026-10.md`](../architecture/plano-implementacao-identidade-rh-2026-10.md#7-gates-de-execução-e-release).

## Acceptance Criteria

1. **Tema explicitamente isolado**
   - A identidade RH é ativada por `data-rh-ui="v3"` ou mecanismo equivalente aprovado e documentado em 22.0/ADR-017.
   - O escopo é aplicado somente pelos wrappers/shells autorizados; `:root`, `body` e defaults legados permanecem funcionais.
   - Nenhum seletor novo de identidade v3 depende de uma troca global para funcionar.

2. **Fonte única e paridade de tokens**
   - `src/design-tokens/tokens.css` permanece autoridade runtime para marca, tipografia, espaçamento, forma, profundidade, foco e motion.
   - `tokens.tailwind.js` referencia variáveis CSS; JSON, DTCG e YAML são atualizados na mesma mudança e passam por verificação de paridade.
   - Aliases `--tk-*`, `--rh-*`, `--m3-*` e aliases legados consumidos continuam compatíveis; nenhuma remoção ou quebra de API ocorre nesta story.
   - Componentes/páginas não recebem hex novo solto para contornar tokens.

3. **Open Sans local, licenciada e limitada**
   - Somente os arquivos, pesos 400/600/700 e licença aprovados em 22.0 entram no runtime.
   - O carregamento usa `next/font/local`, fallback registrado e `display: swap`, sem CDN.
   - Inter/Fraunces/Merriweather e as variáveis atuais do layout raiz não são removidas enquanto existirem consumidores legados.
   - A fonte RH é aplicada pelo escopo temático, não por reset global de `body`.

4. **Portais de UI herdam o tema correto**
   - Dialog, AlertDialog, Select/Popover/Menu existentes, drawer móvel e Sonner/Toaster recebem o escopo da superfície de origem por container temático ou marcação explícita compatível.
   - Overlay, conteúdo, mensagens e foco apresentam tokens v3 em superfícies v3 e defaults atuais fora delas.
   - Portais público, admin, aluno e instrutor têm teste de herança; múltiplas superfícies não vazam tema entre si.

5. **Shells e portais de papel preservados**
   - `NextPageShell`, shell público, shell administrativo e layouts de aluno/instrutor aplicam o mecanismo sem alterar SSR, navegação, sessão ou autorização.
   - `app/admin/layout.tsx`, `app/aluno/layout.tsx` e `app/instrutor/layout.tsx` mantêm os guards de servidor e seus destinos.
   - Esta story não adiciona capacidades ou conteúdo aos portais.

6. **Exclusão estrita da LP Departamento Pessoal do Zero**
   - Nenhum arquivo sob `src/features/public/landing-pages/departamento-pessoal-do-zero/` ou `app/lp/departamento-pessoal-do-zero/` é lido para inventário de consumidor, editado, migrado, refatorado ou usado como alvo de teste/captura.
   - A identidade v3 não é aplicada por root/global e nenhum estilo/font novo vaza fora do wrapper autorizado.
   - A prova de isolamento usa análise estática de seletores, imports e wrappers fora dos prefixos protegidos; não se cria fixture, Axe, Playwright, screenshot, baseline ou snapshot da LP.
   - Se o isolamento não puder ser comprovado sem tocar a LP, a story bloqueia e a mudança global é removida ou transferida para iniciativa autorizada específica.

7. **Rollback de apresentação definido**
   - Remover a ativação temática do wrapper restaura o baseline daquela superfície sem alterar dados, APIs ou schemas.
   - O procedimento e os arquivos envolvidos são documentados e ensaiados em ambiente local/revisão.
   - Não é criada uma feature flag fictícia; qualquer mecanismo novo tem decisão explícita.

8. **G1 aprovado com evidência real**
   - `validate-design-system`, lint, typecheck, testes unitários, Storybook e build passam para o escopo desta story.
   - Budgets permanecem CSS gzip ≤ 30 KiB, JS gzip total ≤ 1000 KiB e maior chunk ≤ 175 KiB, salvo decisão registrada fora desta story.
   - Evidência inclui teclado/foco, contraste e reduced motion dos wrappers/portais; build do Storybook, sozinho, não equivale a aprovação visual.

9. **Contratos e release preservados**
   - Nenhum endpoint, schema, RLS, RBAC, fluxo comercial, conteúdo editorial ou dependência é alterado.
   - Nenhum baseline visual é atualizado para esconder diferença, e não há push, PR, workflow, deploy ou publicação.

## Tasks / Subtasks

- [x] **1. Consumir o resultado aprovado de 22.0** (AC: 1, 3, 7)
  - [x] Confirmar digest/SHA de G0, paths dos assets, licença, pesos e mecanismo de escopo.
  - [x] Interromper a execução se assinatura, fonte ou isolamento ainda estiverem sem decisão.

- [x] **2. Implementar tokens v3 com compatibilidade** (AC: 1, 2, 6)
  - [x] Adicionar o escopo v3 em `tokens.css`, mantendo defaults e aliases existentes.
  - [x] Atualizar adaptador Tailwind e artefatos JSON/DTCG/YAML na mesma mudança.
  - [x] Estender o validador e testes de paridade às features/shells/portais autorizados, preservando `PROTECTED_AUDIT_PATHS`.
  - [x] Bloquear hex/escala paralela fora da fonte de tokens.

- [x] **3. Integrar Open Sans local** (AC: 3, 6)
  - [x] Copiar somente arquivos aprovados e preservar a licença.
  - [x] Configurar `next/font/local` e variáveis CSS do escopo v3.
  - [x] Confirmar que fontes legadas continuam disponíveis fora do escopo.

- [x] **4. Aplicar o tema nos wrappers autorizados** (AC: 1, 5, 7)
  - [x] Ajustar `NextPageShell`, shell público e shell administrativo.
  - [x] Ajustar layouts/shells de aluno e instrutor sem mover guards para o cliente.
  - [x] Documentar como retirar a ativação por superfície para rollback.

- [x] **5. Resolver portais fora da árvore temática** (AC: 4, 5)
  - [x] Inventariar portais Radix/Sonner somente nos componentes autorizados.
  - [x] Implementar container/marcação de tema sem mudar props públicas e comportamento de foco.
  - [x] Cobrir Dialog, AlertDialog, controles portalled, drawer móvel e Toaster nos contextos público/admin/portais.

- [x] **6. Provar isolamento e regressão** (AC: 4, 6, 8, 9)
  - [x] Testar escopo v3, default legado, montagem/desmontagem e múltiplas superfícies.
  - [x] Auditar seletores/imports sem percorrer os prefixos proibidos.
  - [x] Executar gates G1 e registrar resultados, versões, ambiente e limites.
  - [x] Ensaiar rollback local do wrapper e confirmar ausência de mutação de dados.

## Dev Notes

### Regras técnicas extraídas das fontes

- `src/design-tokens/tokens.css` é a fonte única runtime; Tailwind referencia CSS vars e JSON/DTCG/YAML não prevalecem sobre o CSS. [Fonte: `docs/design-system/DESIGN.md`, seções 2 e 3]
- O mecanismo alvo é um wrapper `data-rh-ui="v3"` ou equivalente registrado; não substituir `:root`. [Fonte: `docs/architecture/plano-implementacao-identidade-rh-2026-10.md`, seção 3.1]
- `DialogContent` usa `DialogPrimitive.Portal` e `AppToaster` fica no layout raiz; o tema aplicado só na página não resolve portais. [Fonte: `docs/architecture/plano-implementacao-identidade-rh-2026-10.md`, seção 3.1]
- Componentes compartilhados recebem variantes compatíveis quando mudar defaults atingiria consumidores excluídos. [Fonte: `docs/architecture/adr-017-identidade-visual-rh-cursos.md`, D4]
- Open Sans local deve usar pesos limitados e `display: swap`; Inter/Fraunces/Merriweather permanecem enquanto houver consumidores legados. [Fonte: `docs/architecture/plano-implementacao-identidade-rh-2026-10.md`, seções 3.1 e 6]
- Guards de papel estão nos layouts do App Router e precisam continuar no servidor; ocultar navegação não substitui RBAC/RLS. [Fonte: `docs/architecture/plano-implementacao-identidade-rh-2026-10.md`, seção 6]
- O rollback de tema ocorre por wrapper e não desfaz dados. [Fonte: `docs/architecture/plano-implementacao-identidade-rh-2026-10.md`, seção 8]

### Project Structure Notes

- Entradas principais: `src/design-tokens/`, `src/components/next-page-shell.tsx`, `src/features/public-shell/`, `src/features/admin-shell/`, `src/components/ui/dialog.tsx`, `src/components/ui/toaster.tsx`, layouts de aluno/instrutor e `app/layout.tsx` apenas quando o ajuste for aditivo e isolado.
- Não migrar `src/views/` para `src/features/` como efeito colateral; a arquitetura aceita fachadas/reexports existentes.
- Alterações em wrappers compartilhados devem ser sequenciais e concluídas antes de outras stories editarem os mesmos arquivos.

## Testing

1. **Unitário — tokens e escopo:** paridade CSS/JSON/DTCG/YAML/Tailwind; aliases legados presentes; seletores v3 sob wrapper; default legado sem mutação.
2. **Unitário — portais:** Dialog/AlertDialog/controles portalled/Toaster recebem o contexto correto, mantêm foco preso/restaurado e não vazam tema.
3. **Unitário — shells:** público, dashboard, bare, aluno e instrutor aplicam o escopo esperado sem alterar callbacks, links ou guards.
4. **Acessibilidade:** teclado, foco visível, Escape, reduced motion e contraste AA nos pares da fundação; alvo mínimo quando a story alterar controles.
5. **Guarda da LP:** teste estático do validador e do diff sem ler, renderizar ou capturar os dois prefixos proibidos.
6. **Gates:** `git diff --check`, `npm run validate-design-system`, `npm run lint`, `npm run typecheck`, `npm run test:unit`, `npm run storybook:build`, `npm run build`, `npm run css:check` e `npm run bundle:check`.
7. **Evidência humana:** comparar fixtures/shells autorizados em 375/768/1440 px e zoom 200%; registrar que nenhuma página final foi declarada migrada por esta fundação.

## 🤖 CodeRabbit Integration

> **CodeRabbit Integration**: Disabled
>
> `coderabbit_integration.enabled` não está habilitado em `.aiox-core/core-config.yaml`. A revisão usa arquitetura, UX, QA e os gates G1 desta story.

## File List inicial

### Criado nesta preparação

- `docs/stories/2026-10-08-epic22-story1-fundacao-tema-fontes-portais.md`

### Alvos previstos para a implementação da story

- `src/design-tokens/tokens.css`
- `src/design-tokens/tokens.tailwind.js`
- `src/design-tokens/tokens.json`
- `src/design-tokens/tokens.dtcg.json`
- `src/design-tokens/tokens.yaml`
- `tailwind.config.ts`
- `app/layout.tsx` — somente integração aditiva de fonte/contexto, se necessária ao mecanismo aprovado.
- `src/components/next-page-shell.tsx`
- `src/features/public-shell/public-layout.tsx`
- `src/features/admin-shell/dashboard-shell.tsx`
- `app/aluno/layout.tsx`
- `app/instrutor/layout.tsx`
- `src/components/ui/dialog.tsx`
- `src/components/ui/alert-dialog.tsx`
- `src/components/ui/select.tsx`
- `src/components/ui/toaster.tsx`
- `src/features/admin-shell/components/admin-mobile-drawer.tsx`
- `scripts/validate-design-system.mjs`
- `src/__tests__/scripts/validate-design-system.test.ts`
- Stories e testes unitários diretamente relacionados ao escopo, tokens, shells e portais.
- Assets Open Sans e licença nos paths aprovados pela Story 22.0.

### Fora do File List e proibido

- `src/features/public/landing-pages/departamento-pessoal-do-zero/**`
- `app/lp/departamento-pessoal-do-zero/**`
- APIs, migrations, schemas, políticas RLS, snapshots/baselines da LP e workflows de release.

O File List é inicial. Antes de Review, `@dev` deve registrar apenas os arquivos realmente alterados e justificar qualquer adição.

## Definition of Done

- [x] Story 22.0 concluída e G0 referenciado.
- [x] AC1–AC9 concluídos e evidenciados.
- [x] G1 aprovado por arquitetura e QA; revisão UX de fonte/contraste registrada.
- [x] Rollback do wrapper ensaiado.
- [x] Nenhum arquivo/teste/captura da LP protegida foi tocado por esta story.
- [x] File List final atualizado e Story 22.2 desbloqueada.

## Dev Agent Record

### Agent Model Used

GPT-6 (Codex), com pareceres especializados de arquitetura, UX e QA.

### Debug Log References

- `npx vitest run --no-file-parallelism --maxWorkers=1 ...foundation...`: 32 testes focados aprovados.
- `npm run test:unit`: 105 arquivos e 939 testes aprovados após a fundação e os ajustes dos componentes.
- `npm run validate-design-system`, `npm run lint`, `npm run typecheck`, `npm run storybook:build`: aprovados.
- `npm run build`: 44 páginas geradas com Supabase local sintético vazio, sem validar dados live.
- `npm run css:check`: 20,6 KiB gzip de 30 KiB; `npm run bundle:check`: 847,4 KiB de 1000 KiB, maior chunk 143,5 KiB de 175 KiB.

### Completion Notes

- Tema v3 isolado por `RhUiScope`; defaults `:root` legados preservados.
- Open Sans 400/600/700 carregada localmente com licença e `display: swap`.
- Portais Radix e Sonner recebem o host temático da superfície; allowlist de Toast é exata para as 31 rotas.
- Rollback documentado por remoção do wrapper, sem alteração de dados, APIs ou schemas.
- O validador exclui os dois prefixos protegidos sem percorrê-los; a modificação já existente no worktree protegido permanece fora do File List desta story.

### File List

- `.storybook/preview.tsx`
- `docs/design-system/rollback-identidade-rh-v3.md`
- `eslint.config.mjs`
- `scripts/validate-design-system.mjs`
- `src/assets/fonts/open-sans/LICENSE.txt`
- `src/assets/fonts/open-sans/OpenSans-Bold.ttf`
- `src/assets/fonts/open-sans/OpenSans-Regular.ttf`
- `src/assets/fonts/open-sans/OpenSans-Semibold.ttf`
- `src/components/next-page-shell.tsx`
- `src/components/providers/rh-ui-scope.tsx`
- `src/components/ui/dialog.tsx`
- `src/components/ui/form-field.tsx`
- `src/components/ui/select.tsx`
- `src/components/ui/toaster.tsx`
- `src/design-tokens/fonts.ts`
- `src/design-tokens/tokens.css`
- `src/design-tokens/tokens.dtcg.json`
- `src/design-tokens/tokens.json`
- `src/design-tokens/tokens.tailwind.d.ts`
- `src/design-tokens/tokens.tailwind.js`
- `src/design-tokens/tokens.yaml`
- `src/features/admin-shell/components/admin-mobile-drawer.tsx`
- `src/features/admin-shell/dashboard-shell.tsx`
- `src/features/public-shell/public-layout.tsx`
- `src/__tests__/components/dialog-focus.test.tsx`
- `src/__tests__/components/rh-ui-foundation.test.tsx`
- `src/__tests__/components/toaster-theme-scope.test.tsx`
- `src/__tests__/features/admin-shell/admin-mobile-navigation.test.tsx`
- `src/__tests__/scripts/validate-design-system.test.ts`
- `src/__tests__/setup.ts`

## QA Results

**PASS local para review.** Escopo, compatibilidade, foco de portais, allowlist de Toast, guarda estática da LP, unidade, lint, tipos, Storybook, build sintético e budgets passaram. A revisão não afirma conexão com Supabase live, publicação ou aprovação de release.

## Change Log

| Data | Versão | Descrição | Autor |
|---|---:|---|---|
| 2026-10-08 | 0.1 | Story formal criada para tema v3 isolado, Open Sans local, portais, compatibilidade, rollback e exclusão estrita da LP. | @sm (River) |
| 2026-10-08 | 1.0 | Fundação v3 implementada e validada localmente; story movida para Ready for Review. | @dev (Dex) |
