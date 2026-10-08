---
status: Ready for Review
epic: 22
story: "22.11"
title: "Shell administrativo e base visual dos portais"
---

# Story 22.11 — Shell administrativo e base visual dos portais

## Status

**Ready for Review — implementação e G2 concluídos localmente; publicação não executada.**

## Executor Assignment

```yaml
executor: "@dev"
quality_gate: "@ux-design-expert"
quality_gate_tools:
  - testes de navegação e RBAC
  - Axe e revisão de teclado/foco
  - responsividade 375/768/1440 e zoom 200%
  - lint, typecheck, unit e build
```

**Apoio:** `@architect` para fronteiras de sessão/shell e `@qa` para regressão de acesso, drawers e navegação.

## Story

**Como** usuário administrativo, aluno ou instrutor autenticado,
**quero** um shell coerente com a identidade RH e com navegação adequada ao meu papel,
**para** acessar as áreas autorizadas com clareza, foco previsível e sem perder as proteções de sessão existentes.

## Contexto e valor

Esta story leva a fundação de 22.1/22.2 ao shell administrativo e à base compartilhada pelos portais. Ela organiza sidebar, topbar, drawer móvel e navegação inferior, preservando os 11 módulos administrativos, os destinos por papel e os guards executados no servidor. A migração completa do conteúdo de aluno e instrutor permanece em 22.17 e 22.18.

O protótipo administrativo orienta composição e hierarquia. Seus controles demonstrativos não criam busca global, central de ações, permissões ou dados novos.

## Dependências e fontes

- **Bloqueante:** Story 22.2 concluída e G1 aprovado.
- Decisões e omissões do G0: [`docs/design-system/decisoes-e-equivalencia-identidade-rh.md`](../design-system/decisoes-e-equivalencia-identidade-rh.md).
- Contrato de shells e navegação: [`docs/design-system/DESIGN.md`](../design-system/DESIGN.md).
- Cobertura de 13 entrypoints administrativos e dois portais: [`docs/design-system/matriz-superficies-identidade-rh.md`](../design-system/matriz-superficies-identidade-rh.md).
- Fase administrativa e gates: [`docs/architecture/plano-implementacao-identidade-rh-2026-10.md`](../architecture/plano-implementacao-identidade-rh-2026-10.md).
- Limites arquiteturais: [`docs/architecture/adr-017-identidade-visual-rh-cursos.md`](../architecture/adr-017-identidade-visual-rh-cursos.md).

## Acceptance Criteria

1. **Shell administrativo fiel e funcional**
   - Sidebar, topbar, conteúdo principal, drawer móvel e navegação inferior usam tokens/primitivas v3 e mantêm a hierarquia aprovada.
   - O shell expõe skip link, landmark `main`, título de contexto e indicação acessível do item ativo.
   - Logo/assinatura usa o asset aprovado no G0; nenhum lockup é reconstruído por texto ou CSS.

2. **Cobertura dos 11 módulos e entrypoints do Blog**
   - A navegação administrativa mantém destinos para Visão geral, Cursos, Turmas, Alunos, Leads, Pré-inscrições e matrículas, Instrutores, Processo da RH, Blog, Páginas e Configurações conforme autorização vigente.
   - `/admin/blog/novo` e `/admin/blog/[id]/editar` continuam pertencendo ao módulo Blog sem duplicar item de navegação.
   - Rota ativa, breadcrumbs/contexto e retorno mantêm parâmetros necessários; links inexistentes do protótipo são omitidos.

3. **Navegação responsiva e acessível**
   - Em desktop, tablet e mobile não há overflow de página causado pelo shell.
   - Abrir/fechar drawer preserva Escape, foco preso, restauração de foco, nome acessível e alvo mínimo de 44 × 44 px.
   - Teclado, zoom 200%, reduced motion e leitores de tela conseguem percorrer navegação e conteúdo sem armadilhas.

4. **Sessão e autorização permanecem no servidor**
   - `app/admin/layout.tsx`, `app/aluno/layout.tsx` e `app/instrutor/layout.tsx` preservam verificação de sessão/papel e redirecionamentos existentes.
   - Usuário anônimo e papéis não autorizados continuam bloqueados; esconder item visual não substitui RBAC/API/RLS.
   - Compartilhar componentes de shell não compartilha dados, rotas ou permissões entre admin, aluno e instrutor.

5. **Base dos portais sem antecipar seu conteúdo**
   - `/aluno` e `/instrutor` recebem apenas o enquadramento visual/navegação compatível necessário à fundação.
   - Âncoras, destinos e rótulos existentes continuam disponíveis; a migração de cards, tabelas e estados de conteúdo fica em 22.17/22.18.
   - Não são adicionados certificado, presença, materiais, financeiro, mensagens ou qualquer função de novo LMS.

6. **Busca e ações respeitam contratos reais**
   - Controles existentes mantêm sua função e estados; um campo visual sem contrato não é apresentado como busca global operacional.
   - Busca global, central de ações e notificações novas permanecem omitidas ou claramente indisponíveis conforme G0.
   - Nenhum clique exibe sucesso, contagem ou prioridade produzidos por fixture em runtime.

7. **Estados do shell completos**
   - Loading de sessão/conteúdo, indisponibilidade, erro recuperável e conteúdo vazio preservam foco, anúncio e caminho de retorno.
   - Falha de dados não derruba a navegação nem substitui conteúdo por valores inventados.
   - Toaster, dialogs e drawer herdam o tema v3 definido em 22.1.

8. **Exclusão estrita da LP Departamento Pessoal do Zero**
   - Nenhum arquivo sob `src/features/public/landing-pages/departamento-pessoal-do-zero/` ou `app/lp/departamento-pessoal-do-zero/` é lido para inventário, alterado ou incluído em teste/captura.
   - Nenhum reset global, token raiz, fixture, Axe, Playwright, screenshot, baseline ou snapshot da LP é produzido.
   - Se o shell exigir mudança global com impacto potencial na LP, a story bloqueia até existir iniciativa específica autorizada.

9. **G2 da superfície aprovado**
   - Testes de navegação, papel, teclado, Axe e responsividade passam nas rotas autorizadas.
   - Lint, typecheck, unit, build, design-system e budgets aplicáveis passam no mesmo SHA.
   - Diffs visuais são revisados; snapshots não são atualizados automaticamente para ocultar falha.

10. **Limites de contrato e entrega preservados**
    - Não há mudança de endpoint, schema, RLS, RBAC, persistência, regra de negócio ou dependência.
    - Não há push, PR, workflow, deploy, publicação nem operação em produção nesta story.

## Tasks / Subtasks

- [x] **1. Confirmar fundação e mapa de navegação** (AC: 1, 2, 4, 8)
  - [x] Inventariar somente os shells/configs autorizados e congelar os destinos existentes.
  - [x] Classificar controles do protótipo pelo mapa controle → contrato do G0.
  - [x] Confirmar por diff que nenhum arquivo dos prefixos protegidos foi alterado.

- [x] **2. Implementar composição desktop e responsiva** (AC: 1, 2, 3)
  - [x] Adaptar shell, sidebar, topbar, drawer e navegação inferior com primitivas/tokens v3.
  - [x] Preservar item ativo por path/hash, skip link, landmark, título e conteúdo principal.
  - [x] Validar conteúdo longo e todos os módulos em 375/768/1440 e zoom 200%.

- [x] **3. Preservar sessão, papéis e base dos portais** (AC: 4, 5)
  - [x] Manter guards e redirecionamentos existentes sem alteração.
  - [x] Executar regressão integrada de admin, aluno, instrutor, anônimo e acessos cruzados negados.
  - [x] Limitar aluno/instrutor ao enquadramento consumido em 22.17/22.18.

- [x] **4. Tratar interações e estados** (AC: 3, 6, 7)
  - [x] Preservar Escape, foco preso/restaurado e navegação completa pelo drawer.
  - [x] Omitir notificações/ajuda sem contrato e remover controles inertes.
  - [x] Validar estados de sessão/dados em navegador isolado.

- [x] **5. Executar G2 e registrar evidências** (AC: 8, 9, 10)
  - [x] Rodar testes unitários focados de shell/navegação e lint restrito.
  - [x] Revisar 375/768/1440 px, zoom 200%, Axe, contraste e reduced motion.
  - [x] Auditar diff/File List sem abrir ou capturar os prefixos protegidos.

## Dev Notes

- A configuração canônica da navegação administrativa fica em `src/features/admin-shell/config/admin-navigation.ts`; não duplicar arrays por breakpoint.
- Guards continuam em layouts do App Router. Componentes cliente recebem apenas o estado necessário para apresentar a navegação.
- O protótipo é referência de composição, não fonte de destinos, contagens ou permissões.
- Alterações em `next-page-shell.tsx` e no dashboard shell são sequenciais; evitar execução concorrente com outra story que edite os mesmos arquivos.
- Busca global administrativa permanece iniciativa separada quando não houver contrato operacional já implementado.

## Testing

1. **Unitário:** config de navegação, item ativo, rótulos, callbacks, estados e ausência de destinos demonstrativos.
2. **Integração:** layouts preservam redirecionamentos por sessão/papel; admin, aluno e instrutor não cruzam acesso.
3. **Interação:** drawer/topbar/bottom nav por teclado, Escape, foco preso/restaurado e targets.
4. **Acessibilidade:** Axe A/AA, landmarks, skip link, nomes, ordem de foco, contraste e reduced motion.
5. **Responsividade:** 375/768/1440 px e zoom 200%, títulos longos e navegação completa sem overflow de página.
6. **Guarda da LP:** análise estática de imports/diff; nenhum teste de navegador aponta aos cinco entrypoints excluídos.
7. **Gates:** `git diff --check`, `npm run validate-design-system`, `npm run lint`, `npm run typecheck`, `npm run test:unit`, `npm run build`, `npm run css:check` e `npm run bundle:check`.

## 🤖 CodeRabbit Integration

> **CodeRabbit Integration**: Disabled
>
> `coderabbit_integration.enabled` não está habilitado em `.aiox-core/core-config.yaml`. UX, arquitetura e QA executam os gates desta story.

## File List inicial

### Criado nesta preparação

- `docs/stories/2026-10-08-epic22-story11-shell-admin-portais.md`

### Alvos previstos para a implementação da story

- `src/components/next-page-shell.tsx`
- `src/features/admin-shell/dashboard-shell.tsx`
- `src/features/admin-shell/config/admin-navigation.ts`
- `src/features/admin-shell/components/admin-sidebar.tsx`
- `src/features/admin-shell/components/admin-topbar.tsx`
- `src/features/admin-shell/components/admin-mobile-drawer.tsx`
- `src/features/admin-shell/components/admin-bottom-navigation.tsx`
- `app/admin/layout.tsx`
- `app/aluno/layout.tsx`
- `app/instrutor/layout.tsx`
- Testes unitários/E2E diretamente correspondentes ao shell, navegação, sessão e papéis.

### Fora do File List e proibido

- `src/features/public/landing-pages/departamento-pessoal-do-zero/**`
- `app/lp/departamento-pessoal-do-zero/**`
- APIs, schemas, migrations, RLS, dados de produção e workflows de release.

O File List é inicial; `@dev` deve registrar os arquivos realmente alterados antes de Review.

## Definition of Done

- [x] Story 22.2 concluída e G1 referenciado.
- [x] AC1–AC10 evidenciados no mesmo SHA.
- [x] Navegação dos 11 módulos, entrypoints Blog e base dos dois portais preservada no shell.
- [x] Sessão/RBAC, teclado, foco e responsividade aprovados no G2 completo.
- [x] Nenhum arquivo/captura da LP protegida foi alterado ou produzido neste lote.
- [x] File List final atualizado; Stories 22.12, 22.13, 22.17 e 22.18 podem consumir o shell.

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

- Shell administrativo e dos portais preserva sessão, navegação por papel, skip link, foco, Escape e acesso móvel aos 11 módulos.
- O G2 de superfície e o G3 integrado foram concluídos sobre o candidato manifestado, sem acessar os prefixos protegidos e sem ação remota.

### File List

- `src/lib/router-compat.tsx`
- `src/features/admin-shell/dashboard-shell.tsx`
- `src/features/admin-shell/config/admin-navigation.ts`
- `src/features/admin-shell/components/admin-sidebar.tsx`
- `src/features/admin-shell/components/admin-topbar.tsx`
- `src/features/admin-shell/components/admin-mobile-drawer.tsx`
- `src/features/admin-shell/components/admin-bottom-navigation.tsx`
- `src/__tests__/features/admin-shell/admin-mobile-navigation.test.tsx`
- `docs/stories/2026-10-08-epic22-story11-shell-admin-portais.md`

## QA Results

**PASS local / Ready for Review.** A revisão de superfície está em `docs/qa/epic22-admin-visual-review-2026-10-08.md`; o fechamento integrado está em `docs/qa/epic22-g3-identidade-rh.md`. Build, budgets, E2E, Storybook, Axe, responsividade e contratos aplicáveis passaram. Zoom nativo e leitor de tela nativo não foram executados separadamente; o gate registrou reflow equivalente a 200%, sem declarar certificação WCAG ou release.

## Change Log

| Data | Versão | Descrição | Autor |
|---|---:|---|---|
| 2026-10-08 | 0.1 | Story formal criada para shell administrativo, base dos portais, navegação por papel, a11y e isolamento da LP. | @sm (River) |
| 2026-10-08 | 0.2 | Shell acessível com skip link, contexto, hash ativo, rótulos por papel e acesso móvel ao menu completo. G2 pendente. | @dev (Codex) |
| 2026-10-08 | 1.0 | Implementação, G2 e regressão integrada concluídos localmente; story promovida a Ready for Review. | @dev / @qa (Codex) |
