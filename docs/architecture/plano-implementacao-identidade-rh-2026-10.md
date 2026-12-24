# Plano de implementação — Identidade RH Cursos nos sites e painéis

**Data:** 2026-10-08
**Status:** implementação local concluída; G3 aprovado e candidato em Ready for Review; G4/G5 e publicação não executados
**Épica:** [22 — Identidade RH: público, admin e portais](../epics/epic-22-identidade-rh-publico-admin-portais.md)
**Aplicação alvo:** `rh-cursos-site/`, Next.js App Router
**Direção visual:** protótipos público e administrativo avaliados pelo usuário em 08/10/2026

## 1. Resultado esperado e limite desta entrega

Aplicar a identidade baseada nos impressos da RH Cursos a todas as superfícies ativas autorizadas: páginas públicas, pré-inscrição, autenticação, portal do aluno, portal do instrutor e os 11 módulos administrativos. A troca deve preservar dados reais, contratos, navegação, permissões e capacidade de concluir as jornadas atuais.

O plano foi executado nas Stories 22.0–22.20 sobre as superfícies autorizadas, com build, regressão integrada, revisão visual e readiness local registrados em [`epic22-g3-identidade-rh.md`](../qa/epic22-g3-identidade-rh.md) e [`epic22-readiness-local.md`](../qa/epic22-readiness-local.md). A execução não alterou produção, publicou conteúdo, enviou mensagens nem processou pagamentos. Aprovação visual e G3 continuam separados da autorização de release.

A LP Departamento Pessoal do Zero permaneceu excluída e isolada durante toda a implementação e validação. Uma futura alteração desses prefixos continua exigindo escopo e autorização específicos.

## 2. Evidências e precedência

A [referência aprovada congelada](../design-system/reference/identidade-rh-2026-10-08/README.md) versiona as capturas/análises com manifesto SHA-256 dentro da aplicação. A [matriz de superfícies](../design-system/matriz-superficies-identidade-rh.md) é o mapa de rotas do novo ciclo. O [registro documental](../design-system/registro-documental-2026-10.md) identifica as fontes ativas, baselines preservados e remoções.


| Fonte | O que comprova | Como usar |
|---|---|---|
| `outputs/prototipo-identidade-rh-2026-10-08/brand-analysis.md`, a partir da raiz `site_1.0/` | Origem de cores, geometria, tipografia e divergências de assinatura | Referência da direção; cores amostradas não equivalem a manual oficial |
| `outputs/prototipo-identidade-rh-2026-10-08/fontes-assets.json` | Caminhos e SHA-256 de marca, fontes e imagem | Importar somente assets confirmados; manter licença e proveniência |
| `index.html`, `styles.css`, `app.js` e capturas do protótipo | Anatomia e jornadas públicas demonstrativas | Reimplementar em React; não copiar aplicação baseada em hash para o runtime |
| `admin.html`, `admin.css`, `admin.js`, `admin-ux-analysis.md` e capturas | Anatomia do admin e intenções de interação | Adaptar ao domínio existente; tabelas, funil e painel lateral não criam APIs |
| `qa-report.md` e `admin-qa-report.md` do protótipo | 63 verificações públicas e 31 administrativas no ambiente local | Evidência da prévia; não comprova autenticação, persistência, desempenho ou release |
| [Design System v3](../design-system/DESIGN.md), [ADR-017](adr-017-identidade-visual-rh-cursos.md) e [ADR-014](adr-014-redesign-trust-keith.md) | Contrato alvo da identidade RH e baseline runtime em transição | Preservar decisões técnicas; implementar a mudança somente pelas stories |
| Código, schemas, read models e testes no checkout alvo | Comportamento executável e interfaces atuais | Autoridade para dados, permissões, validação e persistência |

Especialidades ECC usadas no planejamento: design system para tokens e consistência, arquitetura para fronteiras e dependências, produto para equivalência de jornadas e QA para gates. A implementação reutiliza o stack encontrado: Next.js 16, React 19, TypeScript, Tailwind 3, Radix, CVA, react-hook-form, Zod e Sonner. Os números descrevem o `package.json` local; não propõem atualização de dependências.

O ADR-014 é histórico. D1/D2/D3/D8 permanecem: componentes Radix/Tailwind/CVA, formulários existentes e camadas atuais. O ADR-017 registra a transição de D5 (escopo de tokens), D6 (referências visuais) e D7 (fontes); seu registro não aplica valores novos ao runtime. Os canvases Trust Keith deixam de ser alvo de fidelidade para superfícies migradas, preservando sua rastreabilidade histórica. A referência corrente será a matriz da identidade RH e a adaptação aprovada de cada rota.

## 3. Arquitetura proposta

### 3.1. Migração incremental com tema isolado

Manter `src/design-tokens/tokens.css` como fonte única dos valores runtime. Acrescentar um escopo de identidade RH para as superfícies migradas, com alias compatíveis dos tokens semânticos existentes. Não substituir os valores de `:root` nesta iniciativa. `tokens.tailwind.js` e `tailwind.config.ts` continuam adaptadores de CSS vars; JSON/DTCG/YAML são derivados e precisam de paridade verificável.

O escopo definido pelo contrato alvo será um atributo no wrapper, `data-rh-ui="v3"`, ou mecanismo equivalente registrado pela Story 22.1. O mesmo wrapper deve habilitar Open Sans local sem retirar Inter/Fraunces/Merriweather do layout raiz enquanto houver consumidores legados. Formas, escalas e estados são tokens do sistema, não uma segunda folha global copiada do protótipo.

Arquivos reais de entrada:

- `src/features/public-shell/public-layout.tsx`, header, footer e navegação mobile;
- `src/features/admin-shell/dashboard-shell.tsx`, sidebar, topbar, drawer e navegação inferior;
- `src/components/next-page-shell.tsx` para os shells público, dashboard e bare;
- `src/components/ui/`, `src/components/patterns/`, `src/design-tokens/` e seus stories;
- `app/layout.tsx` e `src/styles/globals.css` somente se houver ajuste aditivo com prova de isolamento. Nenhum reset de `body`, font ou token raiz pode afetar a LP protegida.

Radix rende portais fora do wrapper. `DialogContent` em `src/components/ui/dialog.tsx` usa `DialogPrimitive.Portal`; `AppToaster` é montado no layout raiz. A Story 22.1 deve resolver explicitamente herança de tokens nesses portais: container temático ou escopo no conteúdo/overlay/toast por superfície, com defaults atuais preservados. Aplicar o tema apenas na página e ignorar esses portais é uma solução incompleta.

Componentes compartilhados recebem variantes compatíveis quando um ajuste alteraria consumidores excluídos. Não remover aliases legados, mudar props públicas ou alterar o default global de uma primitiva antes de inventário de consumidores autorizados e story específica. Alterações no tema são reversíveis removendo sua aplicação no wrapper da superfície.

### 3.2. Marca, tipografia e conteúdo

| Papel proposto | Valor da referência | Condição de implementação |
|---|---|---|
| Azul de ação | `#115D82` | Usar token semântico; validar todos os estados |
| Petróleo institucional | `#052C41` | Hero, footer e navegação administrativa |
| Ciano de detalhe | `#00B7F1` | Detalhe decorativo ou contraste sobre petróleo; nunca texto pequeno sobre branco |
| Branco e superfícies claras | `#FFFFFF`, variações frias no protótipo | Consolidar o valor final; análise de marca e CSS da prévia têm variações |
| Texto secundário | Há amostra `#6C6D6F` e ajustes de legibilidade nos protótipos | Selecionar a cor de UI por contraste, sem chamá-la de cor oficial da marca |
| Fonte de UI | Open Sans 400/600/700 local | Verificar hashes e licença Apache incluída; `next/font/local`, sem CDN runtime |

A assinatura horizontal escolhida na prévia usa “CURSOS E TREINAMENTO EMPRESARIAL”; outros impressos divergem entre plural, singular e “SOLUÇÕES EMPRESARIAL”. A Story 22.0 precisa definir logo, assinatura positiva/negativa, nomenclatura pública e asset autorizado. Nenhuma assinatura será reconstruída como texto. Sansation/Gotham não serão incorporadas pela mera presença dos arquivos.

Preferir fotografia de treinamento autorizada. A imagem original `public/images/in-company-hero-ai.png`, utilizada na prévia, é ilustrativa de IA; o runtime usa o derivado otimizado `public/images/in-company-hero-ai.webp`, sem apresentá-lo como turma real. Preços, datas, vagas, endereços, telefones, depoimentos e instrutores vêm das fontes operacionais verificadas, nunca dos impressos ou fixtures da prévia.

## 4. Cobertura de rotas e equivalência de jornadas

Os entrypoints ficam em `app/`; features recebem apresentação e modelos; `src/lib/` continua dono de infraestrutura transversal. Há reexports de compatibilidade em `src/features/` e `src/views/`; alguns `src/views/` ainda contêm a implementação. Migrar apenas quando necessário à story, sem renomeação ampla paralela.

A [matriz de rotas](../design-system/matriz-superficies-identidade-rh.md) registra 36 entrypoints de página: 16 públicos/autenticação, 13 administrativos, dois portais e cinco da LP protegida. São **31 entrypoints previstos nesta migração** e cinco excluídos; os 13 do admin representam 11 módulos mais criação/edição de artigo. Rotas dinâmicas exigem estados válidos, inexistentes e indisponíveis, sem limitar a validação ao primeiro slug.

| Superfície / rotas reais | Implementação atual principal | Equivalência obrigatória |
|---|---|---|
| `/` | `src/features/public/home/home-page.tsx` | Acesso a catálogo, agenda, serviços e contato; CTAs preservam destino e contexto |
| `/cursos`, `/agenda` | Features `public/courses`, `public/agenda`; `src/components/courses/`, `src/components/agenda/` | Busca, filtros, estado vazio, indisponibilidade, modalidade e turma com dados reais; filtros não se perdem na paginação |
| `/cursos/[slug]` | `src/components/page-clients/course-detail-client.tsx`, `src/views/public/CourseDetail.tsx` | Programa, instrutor e turma disponíveis; pré-inscrição, orçamento e retorno ao catálogo mantêm slug/contexto |
| `/cursos/[slug]/checkout`, `/inscricao-confirmada` | `course-checkout-client.tsx`, `src/views/public/CourseCheckout.tsx`, feature `enrollment-success` | Validação, consentimento, erros de API, prevenção de duplicidade e confirmação verdadeira; pré-inscrição não equivale a pagamento recebido |
| `/in-company`, `/consultoria`, `/falar-com-especialista`, `/contato` | Features `in-company`, `specialist`, `contact`; `quote-modal.tsx` | Tema, origem de lead, organização, tamanho de equipe e modalidade sobrevivem à navegação; sucesso somente após contrato real responder |
| `/sobre`, `/blog`, `/blog/[slug]` | Features `about`, `blog`; `blog-post-client.tsx`, `src/views/public/BlogPost.tsx` | Conteúdo real, metadados, links, sanitização e estado de artigo inexistente; sem publicar texto demonstrativo |
| `/login`, `/recuperar-senha`, `/auth/confirm` | Features `login`, `password-recovery`; `app/auth/confirm/page.tsx` | Login por papel, destino `next`, erro, link inválido/expirado, troca de senha e saída; preservar sessão SSR |
| `/aluno` e âncoras `#inscricoes`/`#perfil` | `src/views/portal/StudentPortal.tsx`, `app/aluno/layout.tsx` | Perfil, inscrições e estados disponíveis somente do aluno; não transformar reskin em novo LMS |
| `/instrutor` e âncoras `#turmas`/`#alunos` | `src/views/portal/InstructorPortal.tsx`, `app/instrutor/layout.tsx` | Turmas e alunos associados ao instrutor; acesso cruzado continua negado |
| `app/error.tsx`, `app/global-error.tsx`, estados empty/loading/unavailable | Boundaries e componentes existentes | Recuperação honesta, mensagens acessíveis e retorno; alteração global requer o gate de isolamento |

As páginas de autenticação, checkout e portais não estão integralmente desenhadas na prévia. A Story 22.0 deve registrar suas adaptações antes de implementação. Essa ausência não as remove da cobertura. A página demonstrativa “Identidade” e a barra “Explorar admin” não criam novas rotas ou entrada pública para operação administrativa.

### Os 11 módulos administrativos

| Módulo / rota | Código e dependências reais | Aceite funcional específico |
|---|---|---|
| Visão geral — `/admin` | `features/admin/dashboard/`, modelos `dashboard-metrics`, `dashboard-overview`, `dashboard-activity` | KPIs e prioridades derivados; clique aplica filtro correto; atividade não afirma pagamento sem evidência |
| Cursos — `/admin/cursos` | `features/admin/resources/admin-resource-page.tsx` reexporta `views/admin/AdminResourcePage.tsx`; `lib/admin-resource-configs.tsx` | Busca, filtros, seleção, CSV, paginação, detalhe e todos os campos atuais continuam disponíveis |
| Turmas — `/admin/turmas` | Recurso genérico e read models de catálogo | Curso ≠ edição; capacidade indefinida não vira lotação; ocupação usa contrato real |
| Alunos — `/admin/alunos` | Recurso genérico, contratos/admin students | Dados privados, validação, relações e persistência permanecem; nenhum cadastro fictício |
| Leads — `/admin/leads` | Recurso genérico; `features/admin/leads/timeline/`; `lib/hooks/useAdminSearch.ts` | Tabela/funil como apresentação dos mesmos dados; timeline só exibe eventos reais; notas novas dependem de contrato |
| Pré-inscrições e matrículas — `/admin/inscricoes` | Recurso genérico, enrollment API/read models | Status de matrícula e pagamento independentes; pagador separado do participante; contexto somente leitura continua protegido |
| Instrutores — `/admin/instrutores` | Recurso genérico e contratos/admin instructors | Cadastro, status e relações atuais; nenhuma função de usuário derivada só da aparência |
| Processo da RH — `/admin/processo` | `features/admin/processo/admin-process-page.tsx`, `processo-rh.ts` | Guia informativo; selecionar etapa não registra conclusão nem libera oferta |
| Blog — `/admin/blog`, `/novo`, `/[id]/editar` | `features/admin/blog/`, `components/blog/blog-rich-text-editor.tsx` | Editor real, sanitização, prévia e transições existentes; salvar/publicar mantêm sua semântica e autorização |
| Páginas — `/admin/paginas` | `features/admin/pages/`, modelo `site-pages.ts` | Mostrar capacidades existentes; não criar CMS persistente pela reprodução do protótipo |
| Configurações — `/admin/configuracoes` | `features/admin/settings/`, modelo `admin-settings.ts` | Persistência e validação do contrato atual; dado indisponível não recebe sucesso fictício |

O painel lateral reutilizará validações e salvamento atuais do recurso; a prévia contém somente uma fração dos campos. Não simplificar formulários apagando categoria, programa, preço, modalidades, conteúdo público ou relações atuais. Fechamento com alteração pendente requer a proteção existente, Escape, foco restaurado e estado de salvamento. Exportação mantém neutralização de fórmulas CSV e regras atuais de seleção/filtros.

Funil, prioridade de pagamentos, anotações e gráficos são propostas condicionais: mapear a disponibilidade de cada campo/read model em 22.0 e 22.14/22.15. Sem contrato persistente, omitir a ação ou explicar a indisponibilidade; não criar mock em produção. Não trocar IDs/status reais por nomenclaturas dos arrays demonstrativos.

## 5. Fases, dependências e entregas

Esforços são relativos para ordenação: **P** (pequeno), **M** (médio), **G** (grande). Não são prazo ou compromisso de entrega. A equipe estima capacidade depois de conhecer os contratos e a revisão visual.

| Fase | Stories | Dependência | Entrega e gate de saída |
|---|---|---|---|
| 0 — Preparar decisões e referência | 22.0 | Nenhuma | Assinatura/assets, adaptações faltantes, matriz de equivalência, LP excluída, checklist de contratos; aprovação de início registrada |
| 1 — Fundação isolada | 22.1, 22.2 | 22.0 | Emenda arquitetural, tema isolado inclusive portais, fontes locais, primitivas/padrões e Storybook; nenhum impacto global protegido |
| 2 — Público informativo | 22.3–22.8 | 22.2; shells antes das páginas | Home, catálogo, agenda, detalhe, serviços, institucional/editorial; dados/SEO/jornadas preservados |
| 3 — Jornadas transacionais e acesso | 22.9, 22.10 | 22.2 e referências da fase 0; 22.6 para checkout | Auth, recuperação, pré-inscrição e confirmação com integração isolada e RBAC |
| 4 — Administração | 22.11–22.16 | 22.2; 22.11 antes de 22.12/22.13; 22.12 antes de 22.14–22.16 | 11 módulos completos com contratos reais e foco; editor lateral sem perda de campos |
| 5 — Portais | 22.17, 22.18 | 22.9, 22.11 | Aluno e instrutor com adaptações aprovadas e isolamento de dados por papel |
| 6 — Integrar e entregar | 22.19, 22.20 | Todas as superfícies; 22.19 antes de 22.20 | Gate integrado no mesmo SHA, docs coerentes, plano de rollback ensaiado; release só após autorização específica |

Depois da fundação, público e admin podem avançar em paralelo com propriedade de arquivos: um responsável pelos tokens/primitivas, um pelo público e um pelo admin/portais. Alterações em shells comuns, `AdminResourcePage` e `next-page-shell` devem ser sequenciais para evitar conflito. Nenhuma fase promove fixtures ou demanda alteração de Supabase schema, RLS ou gateway para existir.

## 6. Qualidade e evidências obrigatórias

### Contratos, dados e acesso

Preservar `app/api/admin/*`, `app/api/enrollments`, `app/api/auth/*`, `src/lib/supabase/{schemas,mappers,api-validation,admin-read-models,admin-catalog-read-models}.ts`, `src/lib/admin-form-validation.ts`, contextos e sessão SSR. Mudança de endpoint/schema/status é uma story distinta com aceitação de produto; o redesign não autoriza migração de banco, autorização ou credenciais.

`app/admin/layout.tsx`, `app/aluno/layout.tsx` e `app/instrutor/layout.tsx` verificam sessão/papel no servidor. Preservar também autorização de API e RLS; ocultar navegação não substitui esses controles. Testar anônimo, cada papel válido e acesso cruzado negado. Não usar o comentário preparatório de `src/lib/authorize.ts` para inferir o estado das rotas, que já possuem guards reais.

Fixtures visuais vivem em Storybook/testes e ambientes isolados. A aplicação mantém erro/indisponibilidade quando faltam dados reais. `tests/helpers/safe-writable-env.ts` deve aprovar o destino antes de qualquer integração com escrita. Produção recebe apenas smoke de leitura no pipeline; não rodar CRUD/pagamentos contra produção para validar layout.

### Acessibilidade, responsividade e desempenho

- Revisar cada superfície em 375, 768 e 1440 px, mais zoom de 200%; evitar overflow de página, permitindo scroll identificado dentro de tabela/funil.
- Teclado completo, skip link, foco visível/restaurado, Escape, foco preso em modal, rótulos/erros, hierarquia e anúncios de loading/sucesso/erro. Todos os alvos novos/alterados seguem 44 × 44 px ou exceção documentada.
- Axe WCAG A/AA sem violações aplicáveis e inspeção humana com leitor de tela em navegação, formulário e editor. Zero achados automatizados não declara conformidade completa.
- Motion reduzido, contraste AA de texto/controles/estados e distinção além da cor. Não transferir o ciano da marca para texto pequeno no branco.
- `next/image`/dimensões/sizes apropriados, imagem LCP priorizada somente quando necessário, Open Sans local com pesos limitados e `display: swap`, módulos pesados carregados sob demanda. Admin/editor/gráficos não entram no bundle inicial público.
- Gate atual de JS: total gzip ≤ 1000 KiB e maior chunk ≤ 175 KiB (`scripts/check-bundle-size.mjs`); CSS gzip ≤ 35 KiB (`check-css-budget.mjs`; era 30 até 12/2026). Medir o build real da story; nenhum resultado da prévia comprova esses limites.
- Medir Lighthouse mobile em build de produção nas rotas representativas antes/depois. Objetivos de release: LCP ≤ 2,5 s e CLS ≤ 0,1 em cenário comparável; regressão material exige correção ou decisão registrada. INP depende de interação/dados de campo e não deve ser declarado aprovado só por Lighthouse. Verificar limite efetivo de upload do Worker no ambiente alvo, sem assumir como atual o limite histórico do ADR-014.

### SEO e regressão

Preservar slugs, rotas, canonical, titles, descriptions, Open Graph, sitemap, robots, breadcrumbs e JSON-LD emitido de dados reais por `src/lib/seo.ts`, `app/sitemap.ts` e entrypoints. Checkout permanece `noindex`; indisponibilidade não vira conteúdo de catálogo fictício. Redesign não altera URLs; se uma alteração for necessária, precisa de mapa de redirects e story própria.

A matriz de regressão cobre navegação pública → curso → pré-inscrição → confirmação, contato/in company/consultoria → lead, auth/recuperação → papel correto e todas as funções administrativas. Usar suites existentes como base, sem remover asserts funcionais para fazer nova aparência passar:

- `tests/public-journeys.spec.ts`, `agenda-runtime.spec.ts`, `quote-modal.e2e.spec.ts`, `checkout.e2e.spec.ts`;
- `route-auth.spec.ts`, `login-errors.spec.ts`, `password-recovery.e2e.spec.ts`;
- `admin-crud.spec.ts`, `epic20-admin-evolution.spec.ts`, `admin-process-access.spec.ts`;
- `api-contract.spec.ts`, `ui-governance.spec.ts`, `a11y.spec.ts`, testes unitários dos modelos/formulários.

As capturas da proposta são nova referência de migração, não prova de regressão comparativa. Cada atualização de snapshot exige revisão de UX/QA e diferença explicada; nunca apenas `--update-snapshots` para aceitar um resultado. Auditorias novas usam allowlist explícita de rotas autorizadas e excluem os dois prefixos da LP protegida; não gerar fixture, baseline, Axe/Playwright ou inventário de consumidores para ela nesta frente.

## 7. Gates de execução e release

| Gate | Requisitos | Quem aceita |
|---|---|---|
| G0 — Ready | Decisões 22.0, story em `docs/stories/`, contratos/arquivos/aceite e referência aprovados | Produto + UX + arquitetura |
| G1 — Fundação | Design-system validator, lint/typecheck/unit/Storybook, escopo e portais verificados | Arquitetura + QA |
| G2 — Superfície | Jornada/estados reais, responsive/teclado/Axe, comparação visual e integração isolada quando aplicável | UX + QA + produto |
| G3 — Integrado | Mesmo SHA: lint, typecheck, unit/coverage, build, gates API, CSS/bundle/DS, E2E aplicáveis e revisão visual | QA + arquitetura |
| G4 — Pronto para publicar | Commit/artefato identificado, ambiente/vars conferidos, rollback ensaiado, decisões pendentes fechadas e aprovação específica de publicação | Usuário + `@devops` |
| G5 — Pós-release | `verify:workers`, smoke público de leitura e monitoramento de erros/jornadas; fechamento documentado | `@devops` + QA |

Comandos existentes, selecionados conforme a story e executados a partir de `rh-cursos-site/`:

```sh
git diff --check
npm run validate-design-system
npm run lint
npm run typecheck
npm run test:unit
npm run test:coverage
npm run storybook:build
npm run build
npm run bundle:check
npm run css:check
npm run docs:api:lint
npm run docs:api:build
npm run docs:api:check-drift
```

Não executar a suíte ampla por reflexo se ela percorrer escopo protegido. Antes dos comandos de navegador, conferir a allowlist/exclusões em cada spec. Usar `scripts/run-playwright.mjs` com specs aplicáveis; integração só após a guarda do ambiente isolado. `npm run devops:all -- --story <story-final>` é o gate local de entrega após conferir o escopo dos subprocessos. Execução parcial, SKIP ou ausência de credenciais devem aparecer como tais; não equivalem a G3 aprovado.

O deploy real usa os workflows existentes `.github/workflows/ci.yml`, `production-pipeline.yml` e `deploy-frontend.yml` com Cloudflare/OpenNext. Este plano não inicia push, PR, workflow, deploy ou migração. Aprovação de release ocorre sobre resultado concreto, capturas e evidências de um SHA específico.

## 8. Reversão e contingência

1. Antes de migrar, registrar SHA e versão/artefato do Worker estável, screenshots das superfícies autorizadas e resultados de jornada, sem tocar a LP excluída.
2. Organizar commits por fundação/superfície; aplicar o tema por wrapper. Retirar o atributo/import temático de uma superfície restaura seu baseline sem desfazer dados.
3. Pré-release: ensaiar build do SHA anterior e procedimento de rollback no ambiente de revisão. O plano não depende de uma flag nova já existente; se necessário, sua implementação é decidida em 22.1.
4. Pós-release: erro de sessão/RBAC, falha de pré-inscrição, perda de persistência, quebra de navegação ou indisponibilidade relevante dispara reversão para o artefato estável. Definir também janela, responsável e sinal de performance/erro com baseline real em 22.20.
5. Rollback reverte apresentação/artefato; não elimina inscrições, leads, conteúdo ou pagamentos. Como o escopo não inclui migração de banco, nenhuma reversão de schema é esperada. Se uma dependência exigir schema, separar iniciativa e estratégia de compatibilidade antes de continuar.

## 9. Documentação e decisões de release ainda abertas

A documentação de frontend distingue **direção aprovada**, **implementação validada localmente** e **release ainda planejada**. O inventário de manutenção do pacote registra o que foi atualizado, preservado por evidência ou retirado por substituição, com destino e verificação de referências. Não apagar ADR, épica concluída, gate ou story usados para auditoria só porque mencionam o design anterior. Remoção de assets, testes, código ou aliases não está contida em “excluir documentos não utilizados”.

A auditoria desta preparação identificou duas exclusões documentais sem consumidor: o export `docs/design-system/RH Cursos Home.html` e a configuração `_adherence.oxlintrc.json` do pacote legado. Os canvases `.dc.html`, `reference/`, `_ds_bundle`, manifests e specs geradas continuam como baseline/recurso de ferramentas; sua retirada exige antes migrar os consumidores, scripts e referências em uma story própria. A presença desses arquivos não os torna a direção visual corrente, e sua retenção deve constar como dívida de migração, sem declarar limpeza global concluída.

Decisões encerradas na Story 22.0 e seu tratamento implementado:

| Decisão | Tratamento implementado | Estado |
|---|---|---|
| Assinatura/logotipos e nomenclatura | Pacote G0 e manifesto de identidade | Concluído localmente |
| Foto institucional | Ilustração autorizada identificada, com runtime WebP e hashes | Concluído localmente; publicação ainda depende de G4 |
| LP DP do Zero | Excluída, defaults preservados e auditoria allowlisted | Concluído no escopo desta épica |
| Referências de auth/checkout/portais | Adaptações G0, implementação e revisão visual | Concluído localmente |
| Funil/notas/prioridades financeiras | Somente contratos reais; capacidades sem fonte foram omitidas | Concluído conforme o limite do produto atual |
| Conteúdo e contatos | Fontes atuais, ausência honesta e estados indisponíveis | Concluído localmente |

Critério final atingido para revisão local: todas as rotas autorizadas e os 11 módulos possuem referência, story em Ready for Review e evidência de equivalência; nenhum dado demonstrativo ou efeito comercial foi promovido implicitamente. O G3 está aprovado no candidato manifestado. Publicação continua condicionada a G4/G5.
