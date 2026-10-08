# Épica 22 — Identidade RH: público, admin e portais

**Status:** Ready for Review local — Stories 22.0–22.20 implementadas e validadas; G4/G5 não executados
**Data:** 2026-10-08
**Tipo:** Brownfield, migração visual incremental
**Produto/aceite:** usuário, `@pm` e `@po`
**Arquitetura:** `@architect` · **Design:** `@ux-design-expert` · **Execução:** `@dev` · **Qualidade:** `@qa` · **Entrega futura:** `@devops`
**Plano técnico:** [Implementação da identidade RH](../architecture/plano-implementacao-identidade-rh-2026-10.md)

## Objetivo e autorização

Atualizar a aparência e composição das superfícies públicas, administrativas, de autenticação, pré-inscrição e portais para a identidade derivada dos impressos da empresa e apresentada nos protótipos de 08/10/2026. Preservar a capacidade de cumprir todas as jornadas existentes com dados reais, permissões e contratos atuais.

As 21 stories foram implementadas e validadas localmente. O candidato está identificado por manifesto, o G3 está em [`epic22-g3-identidade-rh.md`](../qa/epic22-g3-identidade-rh.md) e o pacote de readiness em [`epic22-readiness-local.md`](../qa/epic22-readiness-local.md). A conclusão local não autoriza publicação: G4/G5 continuam `NOT RUN`.

## Fontes de referência

- [Referência visual congelada](../design-system/reference/identidade-rh-2026-10-08/README.md), com manifesto e hashes. Prévia pública e admin: `outputs/prototipo-identidade-rh-2026-10-08/`, a partir de `site_1.0/`; preservar HTML/CSS/JS, análises, manifest de assets, capturas e relatórios QA como referência.
- [Design System v3](../design-system/DESIGN.md), [ADR-017](../architecture/adr-017-identidade-visual-rh-cursos.md) e [ADR-014](../architecture/adr-014-redesign-trust-keith.md): contrato alvo, decisão da transição e baseline runtime.
- Código de rotas `app/`, features, componentes, contratos Supabase e testes: autoridade de comportamento/dados.
- Épicas 16/19/20: integridade de catálogo, formulários e evolução administrativa já existentes. A nova identidade preserva essas garantias.

## Escopo e fronteiras

Incluído: home, catálogo, agenda, detalhe, in company, consultoria/especialista, contato, institucional, blog/artigo, login/recuperação/confirmação, pré-inscrição/confirmação, portal aluno, portal instrutor, estados de erro/carregamento/vazio e 11 módulos administrativos (Visão geral, Cursos, Turmas, Alunos, Leads, Pré-inscrições e matrículas, Instrutores, Processo da RH, Blog, Páginas, Configurações). A [matriz de rotas](../design-system/matriz-superficies-identidade-rh.md) cobre 31 entrypoints autorizados: 16 públicos/auth, 13 administrativos (11 módulos mais novo/editar artigo) e dois portais; cinco entrypoints da LP permanecem excluídos.

Excluído por padrão: `src/features/public/landing-pages/departamento-pessoal-do-zero/` e `app/lp/departamento-pessoal-do-zero/`, inclusive inventário, fixtures, snapshots, Axe/Playwright e impacto indireto global. Se o usuário decidir atualizar essa LP, abrir escopo/story específicos antes de tocá-la; não absorver sua migração por troca de tokens raiz.

Fora de escopo: novo backend, novo schema, RLS/auth, gateway, automação comercial, envio de mensagens, novo LMS, novos campos de negócio, publicação de copy demonstrativa e atualizações de dependências. Uma intenção da prévia sem contrato disponível é decisão de produto separada.

## Backlog e ordem de implementação

**Esforço:** P/M/G é relativo, não representa prazo. **Status de todas as stories:** Ready for Review local; runtime e documentação implementados no candidato manifestado, sem deploy.

| ID | Story e arquivos alvo reais | Dependências | Esforço | Aceite verificável |
|---|---|---|---|---|
| 22.0 | Decisões de marca/escopo e matriz de equivalência; docs de DS, matriz e specs | — | M | Logo/assinatura/fonte/licença/foto rastreados; adaptações auth/checkout/portais desenhadas; LP excluída ou decisão específica; controles demonstrativos mapeados a contratos |
| 22.1 | Implementar ADR-017 e isolamento de tema/fontes; `src/design-tokens/`, `next-page-shell.tsx`, shells, `ui/dialog.tsx`, `ui/toaster.tsx` | 22.0 | G | Tema `data-rh-ui="v3"` ou equivalente por superfície inclusive portais Radix; default raiz e LP preservados; rollback de wrapper definido; fontes locais; aliases compatíveis |
| 22.2 | Primitivas e padrões de identidade; `src/components/ui/`, `patterns/`, `common/`, stories | 22.1 | G | Estados completos, variantes compatíveis, cores centralizadas em tokens, revisão de contraste, teclado e acessibilidade; Storybook aprovado |
| 22.3 | Shell público; `features/public-shell/public-layout.tsx` e componentes/config | 22.2 | M | Header/footer/menu/skip link/CTAs responsivos; destinos e contexto preservados; sem barra demonstrativa |
| 22.4 | Home; `features/public/home/home-page.tsx`, `app/page.tsx` | 22.3 | M | Hero/foto/marca aprovados, CTAs funcionais, dados reais e metadados mantidos |
| 22.5 | Catálogo e agenda; features `public/courses`, `public/agenda`, componentes `courses`/`agenda` | 22.3 | G | Busca/filtros/modalidade/paginação/estados íntegros; datas/vagas vêm do catálogo real; sem fallback fictício |
| 22.6 | Detalhe de curso; `course-detail-client.tsx`, `views/public/CourseDetail.tsx`, `app/cursos/[slug]/page.tsx` | 22.3 | G | Todos os dados atuais de programa/oferta preservados; tabs/FAQ acessíveis; slug e jornada pré-inscrição/orçamento corretos |
| 22.7 | Serviços e contato; features `in-company`, `specialist`, `contact`, `quote-modal.tsx`; rotas consultoria/especialista | 22.3 | G | Origem/tema e campos atuais sobrevivem ao fluxo; sucesso depende de resposta real; validação/consentimento/erros preservados |
| 22.8 | Institucional e editorial; features `about`, `blog`, `blog-post-client.tsx`, `views/public/BlogPost.tsx` | 22.3 | M | Conteúdo real/sanitizado, artigos inexistentes e links corretos; canonical/OG/JSON-LD preservados |
| 22.9 | Autenticação e recuperação; features `login`, `password-recovery`, `app/auth/confirm/page.tsx` | 22.2, 22.0 | G | Todos os estados e destinos por papel; sessão SSR/rotas API/validação/next intactos; acesso cruzado negado |
| 22.10 | Pré-inscrição e confirmação; `course-checkout-client.tsx`, `views/public/CourseCheckout.tsx`, feature `enrollment-success` | 22.6, 22.9 | G | Mesmos campos/regras e dados reais; erro/retry/double submit testados; persistência em ambiente isolado; confirmação não afirma pagamento |
| 22.11 | Shell administrativo e dos portais; `features/admin-shell/dashboard-shell.tsx`, componentes/config | 22.2 | G | 11 módulos e nav por papel; sidebar/topbar/drawer/bottom nav/busca/foco; sessão e guard no servidor preservados |
| 22.12 | Recursos administrativos e editor lateral; `views/admin/AdminResourcePage.tsx`, reexport feature, `lib/admin-resource-configs.tsx`, `components/admin/form-fields.tsx` | 22.11 | G | Cursos/Turmas/Alunos/Instrutores completos; paginação/busca/filtros/CSV/ações; nenhum campo perdido; salvamento/dirty state/foco e persistência atuais |
| 22.13 | Dashboard e prioridades; `features/admin/dashboard/` e `model/` | 22.11 | M | KPIs derivados, ausência de dados honesta, filtros/destinos corretos e texto não confunde matrícula/pagamento |
| 22.14 | Leads e funil; recurso genérico, `features/admin/leads/timeline/`, `lib/hooks/useAdminSearch.ts` | 22.12 | G | Tabela/funil usam mesmo domínio; busca/origem/status/timeline reais; nenhuma nota/envio fictício; recursos sem contrato omitidos |
| 22.15 | Pré-inscrições/matrículas administrativas; recurso genérico, configs e read models/enrollment API | 22.12, 22.13 | G | Pagador/participante e contexto somente leitura; matrícula/pagamento independentes; prioridade financeira só com fonte real; APIs transacionais preservadas |
| 22.16 | Conteúdo/sistema/processo; features admin `blog`, `pages`, `settings`, `processo`; editor rich text | 22.12 | G | Quatro módulos completos; editor/sanitização/persistência atuais; seleção de etapa informativa; nenhum CMS/publicação inventados |
| 22.17 | Portal aluno; `views/portal/StudentPortal.tsx`, `app/aluno/`, shell | 22.9, 22.11 | M | Referência adaptada aprovada; inscrições/perfil e estados reais; acesso somente ao aluno e âncoras preservadas |
| 22.18 | Portal instrutor; `views/portal/InstructorPortal.tsx`, `app/instrutor/`, shell | 22.9, 22.11 | M | Referência adaptada aprovada; turmas/alunos associados e estados reais; acesso cruzado negado |
| 22.19 | Regressão integrada, docs e aprovação visual; specs/QA/tests autorizados | 22.4–22.10, 22.12–22.18 | G | Matriz 100% coberta; todos os gates aplicáveis no mesmo SHA; a11y/perf/SEO/contratos/RBAC; screenshots só após revisão; docs sem promessas de features ausentes |
| 22.20 | Readiness e rollback local; release futura por runbook | 22.19 | M | Candidato identificado por HEAD + manifesto, rollback local ensaiado, G4/G5 `NOT RUN`; `@devops` executa release e smoke somente quando autorizado |

Sequência crítica: **22.0 → 22.1 → 22.2 → shells → superfícies → 22.19 → 22.20**. Público e admin podem evoluir em paralelo após a fundação, sem edição simultânea de tokens, primitivas, shells comuns ou recurso genérico. Portais aguardam adaptações aprovadas e preservam os layouts de autorização do servidor.

## Critérios de aceite da épica

- [x] Identidade rastreada aos assets fornecidos; assinatura/logos/foto confirmados e licenças preservadas.
- [x] Contrato de DS e decisão arquitetural distinguem direção aprovada de runtime atual; fonte de tokens única com tema isolado.
- [x] Todas as rotas autorizadas da matriz têm story, adaptação visual e evidência funcional, inclusive auth, checkout e portais não desenhados integralmente na prévia.
- [x] Os 11 módulos administrativos mantêm todos os campos, filtros, ações e contratos reais; salvar implica resultado verdadeiro de persistência.
- [x] Catálogo/preço/turma/vagas e dados privados continuam vindo das fontes atuais; nenhuma fixture ou copy demonstrativa foi promovida a produção.
- [x] Papéis e acesso no servidor/API/RLS preservados; aluno e instrutor não recebem permissões administrativas por compartilhar shell.
- [x] Matrícula confirmada não implica pagamento recebido; prioridades usam o campo/read model correto.
- [x] Processo da RH permanece guia; seleção não registra execução nem libera oferta.
- [x] Teclado/foco/reduced motion/contraste/Axe e revisão humana aprovados; 375/768/1440 px e reflow equivalente a 200% sem overflow de página. Zoom e leitor de tela nativos permanecem limitações registradas para G4.
- [x] Metadados, canonical, slugs, sitemap/robots, JSON-LD, sanitização e analytics/consentimento preservados.
- [x] Build, budgets atuais CSS/JS e cenários de desempenho executados; divergências de laboratório estão registradas no G3.
- [x] LP DP do Zero excluída e isolada; nenhuma validação da épica percorreu os prefixos protegidos.
- [x] Docs ativas atualizadas, substituições e exclusões documentais rastreadas, histórico necessário preservado e links verificados.
- [x] G3 do plano técnico aprovado no mesmo candidato manifestado; diffs visuais aceitos sem atualização automática para esconder falhas.
- [x] Rollback de apresentação e restauração do candidato ensaiados sem desfazer dados; G4/G5 continuam `NOT RUN`.

## Validação e estados de entrega

Cada story formal deve conter critérios, tarefas, testes escolhidos, referência visual, File List, exclusões e evidências. Selecionar gates do [plano técnico](../architecture/plano-implementacao-identidade-rh-2026-10.md) proporcionais ao risco. Reutilizar testes de jornada e contratos atuais; acrescentar testes para mudanças de comportamento que tenham risco real. Não testar LP excluída nem usar produção para CRUD.

**Ready for Review local** significa implementação e QA integrados sobre um candidato manifestado. **Ready for release** exige G4, artefato imutável e rollback anterior verificável. **Released** exige publicação autorizada e G5 posterior. O estado atual é Ready for Review local.

## Riscos e decisões de produto

| Risco | Tratamento |
|---|---|
| Troca global altera LP ou consumidores legados | Tema por wrapper, portais tratados e defaults preservados; decisão de escopo antes do código |
| Editor lateral reduz formulários reais | Inventário de campos/ações em 22.0; equivalência e dirty state em 22.12 |
| Fixture cria promessa financeira/comercial | Mapa controle → contrato; recursos sem fonte real ficam fora; matrícula/pagamento separados |
| Fontes/fotos/assinaturas divergentes | Manifest/hash/licença e aceite específico; usar evidência atual para fatos operacionais |
| Layout passa a11y automático e falha no uso | Revisão de teclado/leitor de tela, estados, zoom e tarefas com UX/QA |
| Testes antigos exigem canvas superseded | Preservar assert funcional; revisar baseline só com comparação e decisão explícita |
| Redesign vira refatoração técnica ampla | Reuse > adapt > create; migração feature-first proporcional; schema/RLS/deps fora |

## Resultado da implementação local

Stories 22.0–22.20 estão em Ready for Review, com G3 local, candidato manifestado, revisão visual e rollback local documentados. Não houve commit/push, PR, workflow remoto, deploy ou publicação. O próximo passo é a revisão humana do pacote; G4 só começa após autorização específica sobre um candidato imutável.
