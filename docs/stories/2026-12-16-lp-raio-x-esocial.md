# LP Raio-X do eSocial — integração brownfield

**Status:** Ready
**Executor:** @dev
**Quality gate técnico:** @architect
**Revisão final:** @qa
**quality_gate_tools:** lint, typecheck, testes direcionados, inspeção visual
**Origem:** pedido de integração da LP ao site RH Cursos; repositório `PedroAu/raio-x-do-esocial`, revisão `af11c7a14fcd8879a7d323a1800e7ed05fd382b7`.
**Complexidade:** média; integração isolada de página, sem alteração de banco.

## História e valor

Como visitante interessado em consultoria de eSocial, quero conhecer o Raio-X no site da RH Cursos e acessar o contato comercial, para avaliar a oferta e iniciar uma conversa.

## Escopo e contexto

Integrar o projeto fonte em `/tmp/raiox-lp-inspecao` à aplicação Next.js existente, na rota `/lp/raio-x-do-esocial`, preservando conteúdo, identidade e fluxo de contato WhatsApp do projeto fonte. A referência de LP existente está em `app/lp/departamento-pessoal-do-zero`. Respeitar as orientações de frontend do `AGENTS.md` e design system, isolando estilos para evitar impacto em outras páginas. Não criar integrações ou promessas comerciais ausentes na fonte. Não inclui deploy, publicação, mudanças de banco ou alteração de outras LPs.

## Critérios de aceite

1. Dado um visitante, ao abrir `/lp/raio-x-do-esocial`, a página apresenta as seções, conteúdo, imagens disponíveis e ações comerciais do projeto de origem, adaptadas ao runtime Next.js.
2. Dado que o visitante aciona cada CTA de contato, o destino WhatsApp e a mensagem correspondem ao projeto fonte; a página não envia mensagens automaticamente.
3. A rota possui metadados SEO apropriados e URL canônica coerente com a configuração do site; pode ser acessada diretamente e no recarregamento.
4. A página é utilizável em telas móveis e desktop, com navegação por teclado, texto legível e imagens com alternativas apropriadas.
5. Estilos e dependências da LP não quebram rotas existentes; ativos e fontes são servidos corretamente, sem reintroduzir Mantine/Emotion.
6. Testes direcionados verificam rota, conteúdo principal e destinos dos CTAs; lint, typecheck e verificações aplicáveis são executados, com falhas e limitações registradas.

## Tarefas

- [x] Conferir fonte e configuração do site, identificar ativos, CTAs e padrões SEO. (AC 1–3)
- [x] Portar a página e ativos à rota Next, isolando estilos e preservando comportamento. (AC 1, 2, 4, 5)
- [x] Configurar metadados e descoberta conforme padrões existentes. (AC 3)
- [ ] Cobrir rota e CTAs com testes adequados e verificar experiência responsiva e teclado. (AC 1–6)
- [ ] Executar verificações, registrar resultados e atualizar File List. (AC 6)
- [ ] QA revisa critérios, regressões, acessibilidade e segurança; documenta gate.

## Riscos e reversão

Risco principal: perda de fidelidade na migração de framework ou vazamento de estilos. Mitigar com cotejo da fonte, testes e inspeção visual. Reverter removendo a rota e os ativos exclusivos adicionados nesta story; nenhuma migração de dados prevista.

## Definição de pronto

- [ ] Critérios de aceite atendidos e evidenciados.
- [ ] Testes apropriados, lint e typecheck executados e resultados registrados.
- [ ] Regressões relevantes verificadas; limitações documentadas.
- [ ] File List completa e QA registrado.

## Validação PO

Título, necessidade, valor, critérios verificáveis, escopo, dependências, riscos, complexidade, definição de pronto e alinhamento com o pedido foram revisados. **GO para implementação**, condicionado à conferência da fonte e dos padrões do site pelo Dev; não representa aprovação de publicação.

## Dev Agent Record

### File List

- `docs/stories/2026-12-16-lp-raio-x-esocial.md` (story e registro)
- `app/lp/raio-x-do-esocial/page.tsx` (rota e metadados)
- `app/lp/raio-x-do-esocial/raio-x-page.tsx` (conteúdo e interação)
- `app/lp/raio-x-do-esocial/raio-x.css` (estilos isolados)
- `app/sitemap.ts` (descoberta)
- `public/images/raio-x-do-esocial/folha.webp` e `ester.webp` (imagens)
- `public/fonts/raio-x/` (DM Sans e Manrope variáveis, distribuídas com licenças SIL OFL; obtidas no repositório google/fonts)
- `src/__tests__/features/public/raio-x-landing-page.test.tsx` (testes direcionados)

### Testes e resultados

`npm run test:unit -- src/__tests__/features/public/raio-x-landing-page.test.tsx`: 2 testes passaram, cobrindo conteúdo, destino e mensagem de todos os links WhatsApp, canonical e sitemap. Inspeção visual, acessibilidade, lint e typecheck seguem para QA.

Imagens recuperadas da versão no Lovable pelo orquestrador; convertidas em WebP com qualidade 90. A biografia atual consta como aprovada no histórico do Lovable, segundo conferência do orquestrador. A copy do repositório promete que o problema será identificado, enquanto a COPY-LP-RAIO-X-ESOCIAL-v3 anterior limita o diagnóstico ao que os registros permitem e diverge nas credenciais. A copy original foi preservada: a promessa e a divergência devem ser validadas comercialmente antes de publicação.

## QA Results

### Revalidação em 16/12/2026

- O teste de Home usava uma turma em dezembro de 2026 e dependia do relógio real. Fixado o relógio do teste em 1º/12/2026 e restaurados os timers após cada caso; testes direcionados Home e LP: 6/6 aprovados. O orquestrador reportou suíte completa: 1.406/1.406.
- `PLAYWRIGHT_EXTERNAL_SERVER=1 PLAYWRIGHT_BASE_URL=http://localhost:3117 npx playwright test tests/raio-x-landing.spec.ts --project=functional`: 2/2 aprovados, usando servidor Next local. Verifica Enter no menu e FAQ, retorno do menu após navegar, carregamento das imagens e transição para `/consultoria` sem o escopo da LP. Não equivale a auditoria completa de acessibilidade ou regressão visual em todas as páginas.
- O orquestrador reportou build completo aprovado com catálogo real em modo somente leitura; consultar registro operacional para configuração e evidências.
- O orquestrador reportou lint e typecheck aprovados e `src/__tests__/ci/production-migrations-workflow.test.ts` aprovado em 14/14, incluindo seleção full, frontend-only e rejeição de valor inválido.
- Arquivos adicionais: `src/__tests__/views/public/home.test.tsx` e `tests/raio-x-landing.spec.ts`.

**Parecer QA:** verificações proporcionais de implementação aprovadas com ressalva de cobertura: não foi realizada auditoria completa de acessibilidade nem regressão visual de todas as páginas. O estado de publicação deve ser confirmado separadamente pela equipe DevOps.

**Gate: CONCERNS — 16/12/2026.** A story permanece aberta; não há declaração de suíte integralmente verde nem de publicação.

- Revisão independente: cotejo das seções e CTAs com a fonte Git; destino, texto da mensagem e abertura segura dos links conferidos. CSS específico prefixado com `.raiox`, sujeito também às regras globais do site. Fontes DM Sans e Manrope foram corrigidas para arquivos locais; imagens WebP locais têm dimensões compatíveis com seus atributos.
- Teste independente direcionado: 2 testes passaram, cobrindo conteúdo principal, links WhatsApp, canonical e sitemap. Esse teste não verifica entrega de mensagem nem todas as interações.
- Conforme evidência fornecida pelo orquestrador: prévia desktop e mobile 390×844, menu móvel abrindo e fechando por link, FAQ expandindo e imagem principal renderizada; screenshot desktop revisto após correção das fontes. A evidência informada não inclui uma auditoria completa de navegação por teclado ou regressão visual de todas as rotas.
- Conforme execução reportada: lint, typecheck e `build:verify` passaram. Suíte unitária: 1.405 testes passaram e 1 falhou no teste de Home que depende de turma de 10–11 de dezembro, executado em 16 de dezembro; arquivos Home não foram alterados. A causa temporal é hipótese consistente com o cenário, não correção verificada. O build completo, com variáveis de exemplo e NODE_ENV=production, compilou, mas falhou ao gerar `/agenda` porque o endereço de Supabase é um placeholder indisponível; não comprova build de produção.
- Para ciência comercial: a promessa de identificação da causa na versão Git diverge da copy v3 anterior, que estava para aprovação. O orquestrador identificou aprovação posterior no histórico Lovable para a versão mais recente; a divergência não é tratada aqui como ausência de aprovação.

**Pendências para fechamento:** validar build com ambiente apropriado; resolver ou confirmar causa da falha da suíte e executar verificação de teclado e regressão adequadas. A prévia e os testes não comprovam publicação ou entrega de mensagens.
