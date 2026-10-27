# Revisão visual integrada — admin RH UI v3

Data: 2026-10-08. Resultado: **PASS para a revisão visual representativa das Stories 22.11–22.16**, no Storybook estático local reconstruído. Sem pendências visuais bloqueadoras encontradas nas superfícies e estados abaixo.

## Escopo e evidência

Componentes reais renderizados com fixtures sintéticas, sem sessão autenticada ou escrita externa. O harness bloqueia HTTP fora de localhost, fecha WebSockets e simula falha 503 nas APIs locais. O erro do editor de blog é injetado exclusivamente pelo provider da story, pois o store sem sessão possui fallback local.

As 15 stories foram verificadas em 375, 768 e 1440 CSS px; também em 720 CSS px como equivalente de reflow a 200% numa janela de 1440. O zoom nativo do navegador a 200% não foi medido. Nenhum dos dois prefixos protegidos da LP foi acessado, testado ou capturado.

| Story | Famílias inspecionadas | Resultado |
| --- | --- | --- |
| 22.11 | Shell, sidebar, drawer mobile, navegação inferior, foco e Escape | PASS |
| 22.12 | Cursos, turmas, alunos, instrutores, recurso vazio, formulário inválido | PASS |
| 22.13 | Dashboard populado e vazio, prioridades e tabelas | PASS |
| 22.14 | Leads, filtros, chips e erro da linha do tempo | PASS |
| 22.15 | Pré-inscrições e matrículas | PASS |
| 22.16 | Blog populado/vazio, editor e erro de salvamento, páginas, configurações e processo | PASS |

Revisão humana das capturas: hierarquia, densidade, identidade, legibilidade, estados, foco e reflow. As referências congeladas `admin-preview.png` e `admin-courses.png` orientaram a correção do shell: petróleo na navegação, logotipo sobre branco, detalhe ciano no item ativo. Tabelas extensas conservam rolagem interna identificada, sem transbordamento horizontal do documento.

As capturas efêmeras originais não permaneceram disponíveis no checkout. O conjunto representativo foi reconstruído e versionado em 27/10/2026 sobre o candidato publicado: [pasta persistente](evidence/epic22-signoff-2026-10-27/admin/), [dashboard desktop](evidence/epic22-signoff-2026-10-27/admin/dashboard-1440.png), [curso mobile](evidence/epic22-signoff-2026-10-27/admin/courses-375.png), [leads mobile com erro sintético](evidence/epic22-signoff-2026-10-27/admin/lead-timeline-error-375.png), [drawer mobile](evidence/epic22-signoff-2026-10-27/admin/admin-drawer-375.png), [matrículas desktop](evidence/epic22-signoff-2026-10-27/admin/enrollments-1440.png) e [erro de salvamento mobile](evidence/epic22-signoff-2026-10-27/admin/blog-editor-error-375.png). A decisão humana consolidada está em [`epic22-human-signoff-2026-10-27.md`](epic22-human-signoff-2026-10-27.md).

## Correções concluídas

- Sidebar e drawer com o petróleo aprovado, contraste de texto e foco visível sobre fundo escuro.
- Scrim do modal no escopo admin; navegação inferior abaixo do modal, preservando sua leitura e interação.
- Tabelas do dashboard e recursos com contêiner relativo e região de rolagem nomeada, eliminando overflow causado pelo cabeçalho acessível de ações.
- KPIs de recursos compactos em duas colunas no mobile; altura de controles de filtro, paginação e ações ajustada para 44 px.
- Drawer e editor lateral devolvem foco ao disparador ao fechar por Escape; botão de adicionar item com nome acessível.
- Toolbar do editor com alvos de 44 px; estado sintético de erro mantém título/conteúdo e mostra ação para tentar novamente.
- Stories do shell com contexto App Router; stories integradas e runner com cobertura isolada do lote.

## Gates executados

| Gate | Resultado |
| --- | --- |
| Playwright, `tests/storybook-admin-v3.spec.ts`, worker único | **68/68**, 45,4 s |
| Axe WCAG 2 A/AA e 2.1 A/AA + overflow nos estados capturados | PASS |
| Drawer: Escape, retorno de foco e alvo de fechamento 44 px | PASS |
| Formulário inválido: Escape e retorno de foco em 375/1440 | PASS |
| Erro de timeline em 375/1440 | PASS |
| Editor: conversão para editor visual, erro e preservação do título em 375/768/1440 | PASS |
| Unitários focados: dashboard, recursos, mobile navigation, timeline e blog | **38/38**, 5 arquivos |
| ESLint nos arquivos alterados do lote | PASS |
| TypeScript, `tsconfig.epic22.json` | PASS |
| Build estático do Storybook | PASS |
| `git diff --check` | PASS |

O build emitiu o aviso habitual de chunk acima de 500 kB; não foi executado um gate de performance nesta revisão. As fixtures e o isolamento não validam autenticação, RBAC, persistência real, APIs em produção, Lighthouse, build completo do aplicativo ou publicação. Este parecer não altera automaticamente o status global de conclusão das stories.

## Arquivos deste lote de revisão

Implementação:

- `src/features/admin-shell/dashboard-shell.tsx`
- `src/features/admin-shell/dashboard-shell.module.css`
- `src/features/admin-shell/components/admin-sidebar.tsx`
- `src/features/admin-shell/components/admin-mobile-drawer.tsx`
- `src/features/admin-shell/components/admin-bottom-navigation.tsx`
- `src/features/admin/dashboard/admin-dashboard-page.tsx`
- `src/views/admin/AdminResourcePage.tsx`
- `src/features/admin/leads/timeline/lead-timeline.tsx`
- `src/features/admin/blog/admin-blog-editor.tsx`

Harness:

- `src/views/admin/AdminIntegrated.stories.tsx`
- `src/components/layout/dashboard-shell.stories.tsx`
- `tests/storybook-admin-v3.spec.ts`
- `scripts/run-storybook-a11y.mjs`

Não foram alterados tokens globais, componentes da LP ou arquivos públicos nesta revisão.
