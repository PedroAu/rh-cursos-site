# Matriz de superfícies — identidade RH Cursos

> As decisões de marca, adaptações de auth/checkout/portais e a classificação controle → contrato foram fechadas no conjunto G0 [`rh-identidade-g0-2026-10-08-v1`](decisoes-e-equivalencia-identidade-rh.md).

**Data do inventário:** 08/10/2026.
**Estado:** migração implementada e validada localmente nas 31 superfícies autorizadas; candidato em Ready for Review, sem publicação.
**Referência visual aprovada:** [snapshot e manifesto](reference/identidade-rh-2026-10-08/README.md). Pacote interativo original: `../../../outputs/prototipo-identidade-rh-2026-10-08/` (site público e `admin.html`).

Este mapa foi produzido por leitura dos arquivos da aplicação, dos testes, dos scripts e do protótipo. Não confirma execução de testes, fidelidade visual da aplicação, disponibilidade de serviços ou dados de produção. O inventário contém **36 páginas declaradas em `app/**/page.tsx`**: 16 públicas/autenticação, 13 administrativas, 2 portais e 5 páginas da campanha protegida DP do Zero. URLs dinâmicas representam famílias de páginas, não todos os slugs existentes.

## Baseline de código e destino visual

| Camada | Baseline verificado | Destino da implementação |
|---|---|---|
| Framework | Next.js 16, App Router, React 19, TypeScript; `package.json` exige Node >=24 | Preservar arquitetura e renderização servidor/cliente existentes |
| Componentes | Radix UI, Tailwind CSS 3, CVA; `src/components/ui/` | Reutilizar comportamento acessível e incorporar a identidade nova nas variantes |
| Formulários | React Hook Form/Zod disponíveis; formulários operacionais e schemas já existentes | Preservar campos, validação, persistência, confirmação e mensagens; mudar apresentação por story |
| Tokens | `src/design-tokens/tokens.css`, aliases `--tk-*`, `--rh-*`, `--m3-*`; `src/styles/globals.css`; `tailwind.config.ts` | Promover tokens semânticos da identidade RH; aliases temporários e escopo explícito por superfície |
| Artefatos de tokens | JSON, DTCG, YAML e mapeamento Tailwind em `src/design-tokens/` | Atualizar em conjunto e validar paridade; não tratar inventário antigo como estado final |
| Fontes | `app/layout.tsx` carrega Inter, Fraunces e Merriweather por `next/font/google`; CSS possui camadas herdadas | Open Sans a partir dos assets licenciados dos impressos; definir carregamento local, pesos, fallback e isolamento da LP |
| Paleta proposta | Protótipo: marca `#115D82`, petróleo `#052C41`, ciano `#00B7F1`, gelo `#F2F7F9` | Valores amostrados, sujeitos à consolidação do contrato; validar pares de texto/fundo antes de promoção |
| Geometria | Layout vigente possui cards e tokens de referências anteriores | Recortes e pontos nas áreas institucionais; admin usa superfícies claras e densidade operacional |
| Dados | SSR + `AppStoreProvider` + APIs e projeções Supabase | Preservar contratos; arrays fictícios do protótipo servem à avaliação visual |
| Navegação | Rotas reais em `app/`; protótipo público usa hash e admin independente | Manter URLs reais, metadados, redirects, acesso por papel e deep links |

Há imports ativos de features, views e fachadas de compatibilidade. A migração deve alterar a implementação identificada abaixo, evitando editar uma view que só reexporta uma feature. A migração arquitetural de `views` para `features` não é requisito para entregar a identidade.

## Componentes compartilhados e alcance

| Superfície | Arquivos principais | Alcance e cuidado |
|---|---|---|
| Raiz e estados globais | `app/layout.tsx`, `app/error.tsx`, `app/global-error.tsx`, `src/styles/globals.css`, `src/components/error-boundary.tsx`, `src/components/analytics-consent.tsx`, `src/components/ui/toaster.tsx` | Fonte, estilos de elemento e tokens alcançam todas as páginas, inclusive DP do Zero. Validar consentimento, erros e notificações além das telas felizes |
| Bootstrap público | `src/components/next-page-shell.tsx`, `src/lib/app-store.tsx` | `PublicPageShell`, `BarePageShell`, `DashboardPageShell`; não substituir dados ou sessão para obter screenshot |
| Shell público | `src/features/public-shell/public-layout.tsx`; `components/public-header.tsx`, `public-footer.tsx`, `public-mobile-navigation.tsx`, `whatsapp-support.tsx`; `config/public-navigation.ts` | Site público, navegação mobile, logo, suporte e consentimento. `src/components/layout/public-layout.tsx` é uma fachada |
| Shell admin e portais | `src/features/admin-shell/dashboard-shell.tsx`; `components/admin-sidebar.tsx`, `admin-topbar.tsx`, `admin-mobile-drawer.tsx`, `admin-bottom-navigation.tsx`; `config/admin-navigation.ts` | O mesmo shell atende admin, aluno e instrutor. Diferenciar links por papel; preservar menu mobile e acesso servidor. `src/components/layout/dashboard-shell.tsx` é uma fachada |
| Primitivos | `src/components/ui/{button,input,textarea,select,checkbox,switch,badge,card,table,dialog,alert-dialog,tabs,accordion,progress,avatar,skeleton,form-base,form-field,typography,link}.tsx` | Variantes, foco, contraste, leitura e interação; Radix deve continuar gerindo os comportamentos acessíveis |
| Padrões | `src/components/common/`, `src/components/patterns/` | Busca, estados vazios/carregamento/erro, títulos e composição. Auditar padrões duplicados antes de escolher o padrão mantido |
| Domínio | `src/components/courses/course-card.tsx`, `src/components/agenda/{class-card,calendar-view}.tsx`, `src/components/blog/{blog-card,blog-content,blog-rich-text-editor}.tsx`, `src/components/admin/{form-fields,user-cell,seat-progress}.tsx` | Preservar o significado de curso, turma, disponibilidade, conteúdo rico e ocupação |
| Storybook | `.storybook/preview.tsx`, `.storybook/main.ts`, `src/stories/`, `*.stories.tsx` | Carrega CSS real; sincronizar fonte local e cenários. O addon a11y atual é informativo (`test: "todo"`), não um gate de aprovação |

## Matriz pública e autenticação — 16 páginas

Nas linhas abaixo, o arquivo de entrada Next é indicado primeiro. Os grupos V1–V8 são definidos na seção de validação. “Demonstrada” significa avaliação visual no protótipo, não implementação na aplicação.

| Rota | Código real | Escopo e contrato a preservar | Referência / validação |
|---|---|---|---|
| `/` | `app/page.tsx` → `src/features/public/home/home-page.tsx` | Hero, trilhas, cursos, serviços, CTA e shell; catálogo/SSR/metadados reais | Demonstrada; V1, V2, V6 |
| `/cursos` | `app/cursos/page.tsx` → `src/features/public/courses/courses-page.tsx` | Busca/filtros, catálogo de cursos, curso elegível sem turma, contagem e estados; preservar query params | Demonstrada; V1, V2, V6; unit `views/public/courses.test.tsx` |
| `/cursos/[slug]` | `app/cursos/[slug]/page.tsx` → `src/components/page-clients/course-detail-client.tsx` → `src/views/public/CourseDetail.tsx` | Programa, modalidades, turma selecionada, oferta válida, orçamento e CTA de pré-inscrição; SEO/JSON-LD/notFound | Demonstrada parcialmente com um curso; V1, V2, V3; unit `views/public/course-detail.test.tsx` |
| `/cursos/[slug]/checkout` | `app/cursos/[slug]/checkout/page.tsx` → `src/components/page-clients/course-checkout-client.tsx` → `src/views/public/CourseCheckout.tsx` | Formulário pessoa/empresa/órgão público, turma aberta, consentimento, envio/persistência e falha que preserva campos | Sem tela nova; completar antes da migração. É pré-inscrição, não promessa de pagamento; V3, V6 |
| `/inscricao-confirmada` | `app/inscricao-confirmada/page.tsx` → `src/features/public/enrollment-success/enrollment-success-page.tsx` | Recibo/contexto real da pré-inscrição, ausência de recibo, próxima ação; não inferir matrícula ou recebimento | Sem tela nova; V3; unit `views/public/enrollment-success.test.tsx` |
| `/agenda` | `app/agenda/page.tsx` → `src/features/public/agenda/agenda-page.tsx` | Lista/calendário/filtros e agenda somente de turmas; datas, modalidades, lotação e JSON-LD reais | Demonstrada sem anúncios/datas operacionais; V1, V2, V6 |
| `/in-company` | `app/in-company/page.tsx` → `src/features/public/in-company/in-company-page.tsx` | Conteúdo, formulário/orçamento e criação de lead; preservar origem/interesse e erros | Demonstrada; V1, V2, V6; unit `views/public/lead-consumers.test.tsx` |
| `/consultoria` | `app/consultoria/page.tsx` → `src/features/public/specialist/specialist-page.tsx` com `leadOrigin="Consultoria"` | Mesmo componente do especialista, conteúdo da jornada, origem e metadados próprios | Demonstrada; V1, V2, V6 |
| `/falar-com-especialista` | `app/falar-com-especialista/page.tsx` → `src/features/public/specialist/specialist-page.tsx` | Formulário e contexto próprios; revisar adaptação à direção de Consultoria mantendo rota e origem | Sem tela dedicada; V1, V2, V6; unit `views/public/lead-consumers.test.tsx` |
| `/sobre` | `app/sobre/page.tsx` → `src/features/public/about/about-page.tsx` | Conteúdo institucional, mídia autorizada, prova social existente e metadados | Demonstrada; V1, V6 |
| `/blog` | `app/blog/page.tsx` → `src/features/public/blog/blog-page.tsx` | Artigos publicados, categorias, busca, estado vazio e links reais | Demonstrada; V1, V2, V6; unit `views/public/blog.test.tsx` |
| `/blog/[slug]` | `app/blog/[slug]/page.tsx` → `src/components/page-clients/blog-post-client.tsx` → `src/views/public/BlogPost.tsx` | Artigo rico sanitizado, autor/data, relações e metadata/notFound; não levar copy demonstrativa ao CMS | Demonstrada com artigos de exemplo; V1, V6; unit `components/blog-content.test.tsx` |
| `/contato` | `app/contato/page.tsx` → `src/features/public/contact/contact-page.tsx` | Formulário, dados institucionais, mensagens de erro/envio e lead real | Demonstrada; V1, V2, V6; unit `views/public/contact.test.tsx` |
| `/login` | `app/login/page.tsx`, `app/login/layout.tsx` → `src/features/public/login/login-page.tsx` dentro de `BarePageShell` | Autenticação, recuperação, retorno interno seguro, role, estados; sem adicionar shell público à força | Sem tela nova; V4, V6; unit `views/public/login-page.test.tsx` |
| `/recuperar-senha` | `app/recuperar-senha/page.tsx`, `layout.tsx` → `src/features/public/password-recovery/password-recovery-page.tsx` | Pedido, link de recuperação, alteração de senha, mensagens e sessão SSR | Sem tela nova; V4, V6; unit `views/public/password-recovery.test.tsx` |
| `/auth/confirm` | `app/auth/confirm/page.tsx`, `app/auth/layout.tsx` | Tela transitória/erro da confirmação, parâmetros e redirect interno; lógica local ao App Router | Sem tela nova; V4; definir referência para processando, sucesso e erro |

## Matriz administrativa — 13 páginas

Todas passam por `app/admin/layout.tsx`, que valida sessão/role no servidor e carrega projeções do catálogo e blog. O layout é `force-dynamic`. Preservar esse comportamento, o fallback para leitura pública e as chamadas existentes. O protótipo possui 11 módulos; criação e edição do blog são duas rotas adicionais no runtime.

| Rota | Código real | Escopo e contrato a preservar | Referência / validação |
|---|---|---|---|
| `/admin` | `app/admin/page.tsx` → `src/features/admin/dashboard/admin-dashboard-page.tsx` e `model/` | Navegação, KPIs reais, atividade, próximas turmas e origem; definir regras das prioridades propostas | Demonstrada; V5, V6; unit `lib/dashboard-overview.test.ts` |
| `/admin/cursos` | `app/admin/cursos/page.tsx` → `src/features/admin/resources/admin-resource-page.tsx` (reexport) → `src/views/admin/AdminResourcePage.tsx`, `resource="courses"` | Tabela/filtros, estado de publicação, categorias, ementa/módulos, uploads, criação/edição/exclusão e exportação | Demonstrada; V5, V6 |
| `/admin/turmas` | `app/admin/turmas/page.tsx` → mesma implementação, `resource="classes"` | Vínculos reais curso/instrutor, agenda, datas, capacidade/ocupação, edição e exclusão | Demonstrada; V5, V6 |
| `/admin/alunos` | `app/admin/alunos/page.tsx` → mesma implementação, `resource="students"` | Perfil e vínculos de matrículas, consulta, busca, campos e CRUD existentes | Demonstrada; V5, V6 |
| `/admin/leads` | `app/admin/leads/page.tsx` → mesma implementação, `resource="leads"`; `src/features/admin/leads/timeline/` | Origem, estágios, atendimento, linha do tempo e ingestão; funil deve mapear dados existentes sem criar estados fictícios | Demonstrada; V5, V6; units `features/lead-timeline-*.test.*` |
| `/admin/inscricoes` | `app/admin/inscricoes/page.tsx` → mesma implementação, `resource="enrollments"` | Pré-inscrição/matrícula, aluno/turma e pagamento independentes; edição deve respeitar contratos reais | Demonstrada; V3, V5, V6 |
| `/admin/instrutores` | `app/admin/instrutores/page.tsx` → mesma implementação, `resource="instructors"` | Dados, disponibilidade/vínculos, cadastro, edição e exclusão | Demonstrada; V5, V6; unit `views/admin-resource-instructors-leads.test.tsx` |
| `/admin/processo` | `app/admin/processo/page.tsx` → `src/features/admin/processo/admin-process-page.tsx`, `processo-rh.ts`, `processo.module.css` | Guia de consulta protegido, etapas/query params, responsáveis e links; seleção não registra execução/aprovação | Demonstrada; V5; unit `features/admin-process-page.test.tsx` |
| `/admin/blog` | `app/admin/blog/page.tsx` → `src/features/admin/blog/admin-blog-page.tsx` | Gestão editorial, busca, status e acesso aos editores reais | Demonstrada; V5, V6; unit `features/admin-blog.test.tsx` |
| `/admin/blog/novo` | `app/admin/blog/novo/page.tsx` → `AdminBlogEditor` em `src/features/admin/blog/admin-blog-editor.tsx` | Criação, editor Tiptap, conteúdo/links/SEO, rascunho/publicação com permissões atuais | Sem tela dedicada; simulação do módulo não cobre editor rico; V5, V6 |
| `/admin/blog/[id]/editar` | `app/admin/blog/[id]/editar/page.tsx` → `AdminBlogEditPage` no mesmo arquivo | Carregamento por id, edição persistente, manutenção do formato e tratamento de erro | Sem tela dedicada; V5, V6; units `components/blog-rich-text-editor.test.tsx`, `components/blog-content.test.tsx` |
| `/admin/paginas` | `app/admin/paginas/page.tsx` → `src/features/admin/pages/admin-pages-page.tsx`, `model/site-pages.ts` | Runtime lista rotas reais e é informativo. A edição fictícia de títulos/descrições no protótipo exige story e backend próprios se adotada | Demonstrada com diferença funcional; preservar read-only no redesign base; V5, V6; unit `features/admin-pages/admin-pages-page.test.tsx` |
| `/admin/configuracoes` | `app/admin/configuracoes/page.tsx` → `src/features/admin/settings/admin-settings-page.tsx`, `model/admin-settings.ts` | Dados/preferências e alertas existentes, estados de gravação e falha | Demonstrada; V5, V6; unit `views/admin-settings-page.test.tsx` |

`src/lib/admin-resource-configs.tsx`, `src/lib/admin-form-validation.ts`, `src/lib/app-store.tsx` e `src/components/admin/form-fields.tsx` sustentam os seis recursos. Trocar Dialog por edição lateral precisa manter campos controlados, snapshot de alterações, confirmação de descarte, atalhos, validação, loading/erro, API, foco e restauração ao gatilho. Reaproveitar Radix; não transplantar `admin.js`.

## Extensão CRM — 13/10/2026

A [Story CRM-01](../stories/2026-10-13-crm-operacao-comercial.md) acrescenta uma rota administrativa ao inventário histórico de 08/10. A versão foi preparada de `origin/main` em `4e5ca319a9d1ecc552c879090542316e4b621812`, preservando os demais módulos. Migração e runtime `33d64fb` foram publicados após autorização de 13/10: Worker `5ad3c4cb-5f14-4f47-9942-a405e2f5cb0d`, com smoke e sessão real no domínio aprovados. Evidência própria no [gate de release](../qa/gates/2026-10-13-crm-release.md); o inventário histórico não é reescrito como uma nova validação geral.

| Rota | Código real | Escopo e contratos | Validação |
|---|---|---|---|
| `/admin/crm` | `app/admin/crm/page.tsx` → `src/features/admin/crm/crm-page.tsx`, `deal-editor.tsx`, `model.ts`, `client.ts`, `schemas.ts`, `server.ts`, `api-auth.ts`; navegação em `src/features/admin-shell/config/admin-navigation.ts` | Contatos existentes associados a oportunidades, funil/lista, CSV seguro, atividades manuais, recortes explícitos, auditoria atômica e versão/409. Entrada `CRM comercial` exclusiva de admin, mantendo `/admin/leads` e demais destinos. Sessão SSR e garantia MFA canônicas na página/API; RLS/RPC também devem bloquear acesso direto sem autorização válida. | Unidades de backend/modelos/UI/CLI, SQL/RLS/concorrência, sessão real e build/release do candidato com evidência própria; não herda PASS da Épica 22. |

Dependências importadas da base foram verificadas: primitivas RH, cliente SSR, tipos de lead, CSV, `useAppStore` e componente `LeadTimeline` existem. `LeadTimeline` mantém seu contrato `leadId`; melhorias locais de outro trabalho não são copiadas. O `app-store` da base conserva seu recorte de matrículas por rota. Nenhuma mudança de tema global ou componente legado acompanha esta extensão.

## Portais — 2 páginas fora do protótipo

| Rota | Código real | Escopo | Validação |
|---|---|---|---|
| `/aluno` | `app/aluno/layout.tsx`, `app/aluno/page.tsx` → `src/views/portal/StudentPortal.tsx`; `src/lib/supabase/portal-data.ts` | Adaptação visual do shell por papel, perfil/organização/inscrições e loading/erro/vazio. Manter leitura vinculada à conta; não acrescentar certificados, materiais ou financeiro ao MVP | V4, V6; complementar teste autenticado e visual com fixture controlada |
| `/instrutor` | `app/instrutor/layout.tsx`, `app/instrutor/page.tsx` → `src/views/portal/InstructorPortal.tsx`; `src/lib/supabase/portal-data.ts` | Perfil/especialidade/turmas/alunos vinculados e loading/erro/vazio; sem incluir presença, publicação ou comunicação neste escopo | V4, V6; complementar teste autenticado e visual com fixture controlada |

Os links `#inscricoes`, `#perfil`, `#turmas` e `#alunos` na navegação dos portais são âncoras da mesma página, não novas rotas App Router.

## Campanha DP do Zero — 5 páginas excluídas da migração visual

| Rotas existentes | Código real | Contrato de proteção |
|---|---|---|
| `/lp/departamento-pessoal-do-zero` | `app/lp/departamento-pessoal-do-zero/page.tsx` → `department-personnel-zero-landing-page.tsx` | Manter layout e conteúdo da campanha |
| `/lp/departamento-pessoal-do-zero/checkout` | `app/lp/departamento-pessoal-do-zero/checkout/page.tsx` → `department-personnel-zero-checkout.tsx` | Manter checkout e integração existentes |
| `/lp/departamento-pessoal-do-zero/pagamento/sucesso` | `app/lp/departamento-pessoal-do-zero/pagamento/sucesso/page.tsx` → `department-personnel-zero-payment-status.tsx` | Manter estado e confirmação definidos pelo contrato real |
| `/lp/departamento-pessoal-do-zero/pagamento/cancelado` | `app/lp/departamento-pessoal-do-zero/pagamento/cancelado/page.tsx` → mesmo componente de status | Manter tratamento de cancelamento |
| `/lp/departamento-pessoal-do-zero/pagamento/expirado` | `app/lp/departamento-pessoal-do-zero/pagamento/expirado/page.tsx` → mesmo componente de status | Manter tratamento de expiração |

Os componentes ficam em `src/features/public/landing-pages/departamento-pessoal-do-zero/` e usam `department-personnel-zero-campaign-shell.tsx`. **Exclusão da migração não significa remoção do código ou dos documentos funcionais da campanha.** `scripts/validate-design-system.mjs` contém `PROTECTED_AUDIT_PATHS` para os diretórios da feature e de `app/lp/`. A proteção explícita deve permanecer.

A campanha herda `app/layout.tsx`, `globals.css`, tipografia de elementos, container e alguns componentes compartilhados. Preservar as pastas não basta: o tema novo deve ser isolado nos shells autorizados, inclusive portais, sem promover fonte/tokens globais com impacto na campanha. Conferir essa fronteira por dependências estáticas e pelo escopo do CSS. As cinco entradas acima apenas registram o limite conhecido; não são consumidores de migração nem alvos de inventário, fixture, captura, baseline, Axe ou Playwright nesta frente. Se o isolamento não puder ser demonstrado sem alterar a LP, separar uma story autorizada para esse impacto antes de prosseguir. V8 é referência excluída, sem execução prevista neste plano.

## Validação por jornada

Esta tabela identifica suites existentes e complementos necessários. Nenhum resultado de execução é declarado neste inventário. Caminhos de unit abaixo são relativos a `src/__tests__/`.

| Grupo | Suites existentes | Complementos e aceite da migração |
|---|---|---|
| V1 — navegação e leitura pública | `tests/smoke-crawl.spec.ts`, `tests/route-auth.spec.ts`, `tests/public-journeys.spec.ts` | Rotas, CTA, menu mobile, metadados/SSR, slug inválido, sem dados, erro e sem overflow; adaptar expectativas de copy somente quando fizerem parte da story |
| V2 — descoberta e contatos | `tests/epic5-search-motion.spec.ts`, `tests/agenda-runtime.spec.ts`, `tests/quote-modal.e2e.spec.ts`, `tests/epic14-mantine-removal.smoke.spec.ts` | Busca acentuada, limpar/contagem, filtros/paginação, calendário/lista, formulário/origem/contexto e falha de envio; contraste e foco no modal |
| V3 — pré-inscrição | `tests/checkout.e2e.spec.ts`, trechos de `public-journeys`; units `views/public/pre-enrollment.test.tsx`, `views/public/course-checkout-a11y.test.tsx`, `lib/public-pre-enrollment-contract.test.ts`, `lib/checkout-class-resolution.test.ts` | Todas as categorias de solicitante, turma inválida/fechada/lotada, recibo após persistência, falha mantém entradas e retorno/deep link; não transformar pré-inscrição em compra por mudança de layout |
| V4 — identidade e acesso | `tests/route-auth.spec.ts`, `tests/login-errors.spec.ts`, `tests/password-recovery.e2e.spec.ts`; units `lib/session-routing.test.ts`, `lib/password-recovery.test.ts` | Roles, sessão ausente/expirada, destino de retorno seguro, confirmar/recuperar; complementar estados autenticados de aluno/instrutor |
| V5 — operação administrativa | `tests/admin-crud.spec.ts`, `tests/admin-polish.spec.ts`, `tests/epic15-admin-dashboard-fidelity.spec.ts`, `tests/epic15-blog-pages.spec.ts`, `tests/epic20-admin-evolution.spec.ts`, `tests/admin-process-access.spec.ts`; units de admin recursos, formulários, timeline, métricas e editores | CRUD e relações preservados, painel lateral com descarte/restauração de foco, filtros separados matrícula/pagamento, funil com estados reais, valores não definidos, editor rico e shell por papel |
| V6 — a11y, visual e interação | `tests/a11y.spec.ts`, `tests/ui-governance.spec.ts`; `tests/keyboard.baseline.spec.ts`, `tests/visual.baseline.spec.ts`, `tests/a11y.baseline.spec.ts`; units `components/dialog-focus.test.tsx`, `features/admin-shell/admin-mobile-navigation.test.tsx` | Novas referências por viewport, desktop/tablet/mobile, teclado, foco visível, zoom, reduced motion, leitura de tabelas, formulários e gráficos; estender cobertura a portais e estados não felizes |
| V7 — tokens e desempenho | `src/__tests__/scripts/validate-design-system.test.ts`; `validate-design-system`, `css:check`, `bundle:check`, `build:time-check`, `storybook:build`, `test:lighthouse` | Incluir features reais e portais no audit de fonte, preservando LP; tokens CSS/JSON/DTCG/Tailwind coerentes, fontes otimizadas e budgets medidos com build válido |
| V8 — referência protegida; fora desta frente | Suites existentes da campanha e dos pagamentos permanecem preservadas | Sem execução, auditoria ou atualização de capturas nesta migração. Isolar o tema novo; eventual impacto na LP depende de story autorizada separada, com seu próprio aceite e validação |

O protótipo foi testado como HTML/JS independente. Seus relatórios não substituem V1–V7, integração real ou aprovação de release. V8 permanece fora desta frente. As suites que escrevem em Supabase devem executar no ambiente isolado previsto em `docs/guides/e2e-isolated-supabase-ci.md` e em `tests/helpers/safe-writable-env.ts`; não usar produção para validar redesign.

## Dependências que impedem apagar referências e snapshots agora

| Artefato | Consumidor executável ou contrato | Condição para substituição/remoção futura |
|---|---|---|
| `docs/design-system/*.dc.html`, inclusive `RH Home Sections.dc.html` | `scripts/build-fidelity-references.mjs` lê canvases e fragmento de Home | Migrar o gerador para a referência RH consolidada antes de apagar arquivos consumidos |
| `docs/design-system/tokens/{fonts,colors,typography,spacing,effects}.css`, `styles.css` | Mesmo gerador concatena os arquivos para gerar HTML autocontido | Separar tokens de documentação do runtime e atualizar o gerador; não confundir com `src/design-tokens/` |
| `docs/design-system/reference/*.html` | `scripts/capture-epic14-fidelity.mjs` renderiza referência pareada; arquivos identificados em specs | Atualizar alvos, origem, viewport e evidência; manter capturas válidas para rotas ainda não migradas |
| `docs/design/redesign/{public-specs,admin-specs}/` | `scripts/build-fidelity-specs.mjs` recria os documentos | Desligar/reorientar esse gerador para impedir reintrodução de especificações obsoletas |
| `docs/qa/fidelity-signoff.json` | Harness de captura compara `canvasDigest` e sign-off manual | Nova identidade precisa de nova evidência vinculada ao digest; aprovação anterior não é herdada |
| `tests/ui-governance.spec.ts-snapshots/*.png` | `toHaveScreenshot` em `tests/ui-governance.spec.ts`; `npm run test:visual` | Atualizar por superfície intencionalmente migrada, revisar diff e executar comparação; não remover para esconder diferenças |
| `tests/baseline/*.png` | Capturas históricas de `tests/visual.baseline.spec.ts` | Identificar captura histórica vs snapshot bloqueante; atualizar apenas com `UPDATE_VISUAL_BASELINES=1` quando necessário |
| Scripts de comparação/update | `src/__tests__/ci/visual-baseline-separation.test.ts` exige separação; workflows não podem atualizar baseline | Preservar `test:visual` como comparação e `test:visual:update` como atualização explícita fora do CI |
| `docs/design/tokens-cor-superficie.md` | `scripts/contrast-matrix.mjs` produz a matriz da paleta vigente | Atualizar o script junto da promoção dos tokens; documento regenerado deve representar o runtime novo |
| `src/design-tokens/*` e classes `tk-*` | CSS global, Tailwind, componentes, features, portais e tests | Migrar consumidores antes de retirar aliases e valores herdados; naming antigo não prova desuso |
| Pastas/documentos funcionais DP do Zero | Campanha, checkout/status, regras de exclusão e testes | Permanecem fora da limpeza de layout; eventual alteração pede escopo próprio |

Os comandos `fidelity:references`, `fidelity:specs`, `test:epic14:fidelity:capture` continuam no `package.json`. A documentação do redesign novo pode tornar o material antigo histórico, mas a remoção física dos arquivos listados exige tratar esses consumidores na implementação.

## Limites dos gates atuais e budgets

`validate-design-system` percorre `src/components`, `src/views/public` e `src/views/admin`. Muitas telas reais estão em `src/features/` e os portais ficam em `src/views/portal/`; portanto, o escopo atual não demonstra conformidade integral do front. A implementação deve ampliar o audit e seus testes mantendo `PROTECTED_AUDIT_PATHS`. A verificação atual de paridade compara papéis de success/error/danger; não prova paridade de todos os tokens da nova marca.

| Gate existente | Default verificado no script | Como usar na migração |
|---|---|---|
| `npm run css:check` | CSS somado em `.next/static`, gzip <=30 KiB; `CSS_GZIP_BUDGET_KB` permite override válido | Medir build completo; não aumentar budget para compensar duplicação de CSS |
| `npm run bundle:check` | JS em `.next/static/chunks`: total gzip <=1000 KiB; maior chunk <=175 KiB | Números são budgets, não desempenho atual; justificar mudança com medição se necessária |
| `npm run build:time-check` | Compile <=10 s; wall <=25 s; parser depende de output Next | Baseline comentado é de 07/07/2026, não medição deste plano; medir no ambiente adequado |
| `npm run test:lighthouse` | Executa build e `scripts/run-lighthouse.mjs` | Registrar resultados e limitações de rotas/dados/ambiente |
| `npm run storybook:build` | Compilação das stories | Complementar com revisão a11y/visual: build sozinho não aprova design |

Vite permanece como ferramenta de Vitest e do adapter `@storybook/nextjs-vite`; a aplicação principal usa Next. Remover Vite por considerar documentação SPA antiga obsoleta quebraria ferramentas mantidas.

## Diferenças entre prévia e produto que exigem decisão de implementação

1. Completar referências de checkout/recibo, login/recuperação/confirmação, especialista e portais. O admin precisa de referências dos editores de blog e de estados de gravação/falha, além dos módulos da prévia.
2. Confirmar assinatura institucional, variantes do logo e paleta final. Os valores extraídos dos impressos não constituem manual oficial; manter provenance e licença de Open Sans.
3. Definir a apresentação do catálogo e agenda com turmas reais: a prévia evita datas, preço e disponibilidade inventados; o runtime deve preservá-los conforme o contrato.
4. Detalhar funil de leads, filtros de prioridade e edição lateral como stories de interação. Prioridade deve indicar qual dado, filtro e destino a sustentam; não inferir urgência a partir de mock.
5. Manter `/admin/paginas` como gestão informativa de rotas no redesign base. Se edição/publicação institucional for desejada, criar story própria com persistência e autorização, pois o editor da prévia é simulado.
6. Definir escopo dos aliases `tk/m3/rh`, fonte e estilo global para proteger DP do Zero; tratar essa dependência antes da promoção universal de tokens.
7. Trocar assertions de classes/paleta anteriores, como em `epic20-admin-evolution.spec.ts`, por expectativas do novo contrato sem retirar assertions de comportamento. Atualizar screenshots somente após revisão visual concreta.

## Documentação vigente versus documentação desatualizada

Na leitura deste inventário, `README.md`, `docs/ARCHITECTURE.md`, `docs/CONTRIBUTING.md` e `docs/architecture/system-architecture.md` ainda descreviam Mantine/Emotion/Mantine Form como stack vigente. `package.json`, `app/layout.tsx`, `.storybook/preview.tsx` e o código de UI indicam Radix/Tailwind/CVA, React Hook Form/Zod e Sonner. A revisão documental de 08/10 corrigiu README/CONTRIBUTING/mapa e classificou a descoberta de junho como histórica; o índice canônico é `docs/design-system/README.md`.

`docs/design-system/DESIGN.md`, o ADR-014 e referências de fidelidade anteriores descrevem Trust Keith/Executive Precision. Devem distinguir **baseline preservado durante a transição** da **identidade RH proposta**, com vínculo ao plano novo. Histórico de ADR, stories concluídas, contratos API, segurança, campanha, testes e QA não se torna dispensável apenas por conter termos da identidade anterior; a limpeza precisa de consumidores e destino documentados.

Esta matriz é o mapa de código usado para implementar e revisar o candidato local. A evidência integrada está em [`epic22-g3-identidade-rh.md`](../qa/epic22-g3-identidade-rh.md); publicação permanece uma etapa futura condicionada a G4/G5.
