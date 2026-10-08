# Design System v3 — Contrato de evolução visual RH Cursos

> O conjunto G0 versionado de decisões de marca, adaptações e equivalência funcional está em [`decisoes-e-equivalencia-identidade-rh.md`](decisoes-e-equivalencia-identidade-rh.md). Ele autoriza a fundação das Stories 22.1–22.2 e preserva o contrato funcional existente.

**Versão do contrato:** 3.1.0

**Status:** implementado e validado localmente nas superfícies autorizadas da Épica 22; candidato em Ready for Review, ainda não publicado.

**Última revisão:** 2026-10-08
**Identidade implementada:** RH Cursos derivada dos impressos, conforme as prévias pública e administrativa aprovadas. **Baseline preservado:** defaults fora de `data-rh-ui="v3"`, inclusive a fronteira da campanha protegida.

Este é o contrato normativo do novo layout nas superfícies autorizadas. As Stories 22.0–22.20 implementaram o contrato e o G3 local registrou a evidência integrada. Publicação não foi executada. As salvaguardas de compatibilidade e isolamento do contrato v2 permanecem.

## 1. Escopo e fronteiras

O contrato aplica-se a novas mudanças aprovadas nas superfícies públicas, administrativas, de autenticação e portais da RH Cursos. A ordem de adoção é sempre incremental e deve vir em uma story própria por superfície.

### Exclusão inegociável

Os diretórios abaixo estão integralmente fora deste contrato e da story de fundação:

- `src/features/public/landing-pages/departamento-pessoal-do-zero/`
- `app/lp/departamento-pessoal-do-zero/`

Não se deve alterar, migrar, inventariar como consumidor, tokenizar, refatorar, criar fixture, teste Axe/Playwright, baseline ou snapshot para esses diretórios. Uma mudança global que possa afetar essa LP indiretamente é bloqueada nesta frente e precisa de uma story autorizada, com avaliação específica de impacto. Esta regra também vale para scripts de auditoria: eles não devem percorrer os dois prefixos.

## 2. Fontes de verdade e precedência

Em caso de conflito, use a primeira fonte aplicável e registre uma decisão antes de alterar qualquer implementação:

1. [ADR-017 — Identidade visual RH Cursos](../architecture/adr-017-identidade-visual-rh-cursos.md) define o novo ciclo; decisões estruturais D1–D4 e D8 do [ADR-014](../architecture/adr-014-redesign-trust-keith.md) continuam aplicáveis. O plano trata a transição de seus valores, fontes e baselines visuais.
2. `src/design-tokens/tokens.css` é a fonte única dos valores runtime, conforme ADR-014 D5.
3. `src/design-tokens/tokens.tailwind.js` é o adaptador Tailwind e deve referenciar variáveis CSS, nunca duplicar valores literais.
4. `src/components/ui/`, `src/components/patterns/` e seus stories são a API implementada; o código e os tipos públicos prevalecem sobre exemplos antigos.
5. Este documento define consumo, semântica, acessibilidade, governança e critérios de aceitação do sistema.
6. `src/design-tokens/tokens.json`, `src/design-tokens/tokens.dtcg.json` e `docs/design-system/tokens/` são artefatos de intercâmbio ou referência. Eles não substituem o runtime e qualquer divergência deve ser tratada numa story de paridade, não por edição global ad hoc.

Os canvases e arquivos `.dc.html` em `docs/design-system/` são referências históricas de fidelidade, não uma segunda implementação nem fonte de novos tokens.

## 3. Contrato de tokens

Todo valor visual novo deve ser expresso por token semântico e rastreável. Páginas e padrões não criam uma escala paralela de cores, espaçamento, raio, elevação ou motion.

| Domínio | Tokens runtime canônicos | Regra de consumo |
|---|---|---|
| Marca e cor | `--tk-brand`, `--tk-accent`, `--tk-ink`, `--tk-surface`, `--tk-line`, `--rh-*` | Escolher papel semântico; não escrever hex em componente ou página. |
| Estado | `--tk-success`, `--tk-error`, `--tk-focus` | O estado deve vir acompanhado de texto, ícone ou nome acessível quando a cor não bastar. |
| Tipografia | `--tk-font-*`, `--tk-text-*`, `--tk-weight-*`, `--tk-leading-*`, `--tk-tracking-*` | Display, serif e body são funções, não escolhas livres por tela. |
| Espaçamento e layout | `--tk-space-*`, `--tk-pad-*`, `--tk-gap-*`, `--tk-container*` | Usar a escala; exceções exigem justificativa no PR da story. |
| Forma e profundidade | `--tk-radius-*`, `--tk-shadow-*` | Raio e sombra comunicam o tipo de superfície; não usar valores arbitrários sem decisão registrada. |
| Foco e motion | `--tk-focus-ring`, `--tk-focus-offset`, `--tk-ease`, `--tk-duration-*` | Foco é visível; motion respeita redução de movimento. |

### Camadas e compatibilidade

- `--tk-*` contém os valores do baseline atualmente implementado. Na migração, mapear seus papéis para a nova identidade dentro do escopo autorizado; o prefixo não obriga conservar a estética antiga.
- `--rh-*` contém papéis de marca RH usados pelo remapeamento aprovado.
- Aliases semânticos `--tk-text`, `--tk-bg`, `--tk-cta` e correlatos tornam a intenção explícita e são preferíveis quando descrevem o uso.
- `--color-*`, `--spacing-*`, `--radius-*`, `--shadow-*`, `--font-*`, `--button-*`, `--input-*` e `--card-*` são aliases legados de compatibilidade. Não devem ser removidos ou renomeados sem inventário e plano de migração. Valores novos só entram nas stories de fundação/migração autorizadas, com isolamento e análise de impacto.

Uma alteração de token exige: story aprovada, motivo de produto/UX, decisão arquitetural quando afetar fonte de verdade ou compatibilidade, inventário de impacto fora das exclusões e evidência de qualidade. Não há “limpeza” global implícita.

## 3.1 Direção visual alvo

| Papel | Valor de referência | Aplicação |
|---|---|---|
| Marca/ação | `#115D82` | Botões, links e informação institucional |
| Petróleo | `#052C41` | Hero público, sidebar admin e áreas de alto contraste |
| Ciano | `#00B7F1` | Detalhes, seleção e sinalização; texto petróleo quando usado como fundo |
| Superfície de leitura | `#FFFFFF` e `#F2F7F9` | Conteúdo e tabelas, com separadores discretos |
| Texto secundário admin | `#536875` | Referência ajustada na QA para contraste em superfícies claras |
| Tipografia | Open Sans local, pesos 400/600/700 | Títulos, corpo e UI; licença e pesos conferidos na story de fundação |

Valores são referências das prévias, não tokens novos já instalados. A paleta de marca foi amostrada de arquivos originais; selecionar papéis finais e registrar contrastes antes de integrar. Ciano/branco tem contraste insuficiente para texto pequeno; não usar essa combinação. Success/warning/error mantêm papéis próprios, com rótulo e contraste validados.

O símbolo e o arco do logotipo são preservados. A assinatura institucional precisa ser consolidada porque o acervo apresenta variantes. Geometria angular e onda de pontos aparecem em áreas institucionais; não interferem na leitura de tabelas ou formulários.

## 3.2 Escopo e adoção dos tokens

A fundação começa pelo mapa de consumidores e por um escopo explícito em shells autorizados, por exemplo `[data-rh-ui="v3"]`. Não trocar fonte, paleta, aliases e estilos do root indiscriminadamente: os caminhos protegidos herdam o layout e o CSS global. Dialogs, popovers, menus e toasts por portal exigem container/herança explícita para receber a versão correta.

Manter `tokens.css` como autoridade runtime. O adaptador Tailwind e os intercâmbios JSON/DTCG devem ser atualizados junto à implementação, não antes dela para simular paridade. A auditoria atual cobre componentes e views; sua ampliação para features/shells/portais autorizados faz parte da Épica 22, mantendo as exclusões existentes.

## 4. Componentes e composição

O stack autorizado é **Radix + Tailwind + CVA**. Não introduza uma biblioteca de UI concorrente sem ADR.

| Camada | Local | Contrato |
|---|---|---|
| Primitivas | `src/components/ui/` | `accordion`, `alert-dialog`, `avatar`, `badge`, `button`, `card`, `checkbox`, `chip`, `dialog`, `error-boundary`, `form-base`, `form-field`, `input`, `link`, `progress`, `select`, `skeleton`, `switch`, `table`, `tabs`, `textarea`, `toaster`, `typography`. A API pública são os tipos e variantes exportados por cada arquivo. |
| Padrões | `src/components/patterns/` | `course-card`, `feature-list-item`, `paper-card`, `section-heading`, `stat-block`, `testimonial`. Combinam primitivas, sem reimplementar tokens ou controles base. |
| Shells | `src/features/public-shell/` e `src/features/admin-shell/` | Compõem navegação, contexto e layout; não são uma biblioteca de componentes paralela. |

### Regras de API e estados

1. Preserve compatibilidade de props, `ref`, nomes acessíveis e contratos de eventos de uma primitiva; uma quebra requer versão/story de migração.
2. Todo controle expõe os estados aplicáveis: repouso, hover, foco visível, ativo, desabilitado, carregando e erro/sucesso quando houver feedback.
3. Padrões recebem conteúdo e dados por props; regras de negócio, acesso a dados e navegação ficam em features/rotas.
4. Composição usa primitivas e tokens do sistema. Classes arbitrárias só são aceitáveis quando não há token equivalente, estão justificadas e não criam nova linguagem visual.
5. Toda variante nova exige story, story de Storybook quando aplicável e revisão de UX/QA antes de virar padrão reutilizável.

## 4.1 Composição por experiência

- **Público:** hero petróleo, descoberta de cursos, catálogo/agenda distintos e jornadas para equipe/consultoria. Preservar URLs, dados SSR, SEO e JSON-LD; valores comerciais dependem de fonte operacional.
- **Admin:** sidebar agrupada, densidade de trabalho, tabelas claras, filtros, prioridades e editor lateral. Preservar todos os campos, paginação, permissões e feedback. Busca global/funil/prioridades exigem integração própria; não são apenas CSS.
- **Autenticação e portais:** mesma linguagem e componentes, com rotas de login, recuperação, aluno e instrutor. Sem referências aprovadas no protótipo, devem passar por especificação visual antes da implementação.
- **Checkout/confirmação:** manter regras de pré-inscrição, estados reais e validações. Um layout novo não comprova pagamento nem sucesso de backend.

Os formulários do protótipo simulam ações. Na aplicação, nenhuma confirmação de cadastro, envio ou publicação pode vir de arrays locais. Processo da RH continua guia de consulta; matrícula, pagamento e confirmação de turma são controles diferentes. `/admin/paginas` é catálogo informativo no runtime; editar conteúdo exige capacidade e contrato próprios.

## 5. Invariantes de acessibilidade e interação

Estes são requisitos de implementação para mudanças novas ou modificadas; não são uma declaração de que todo legado já está conforme.

- **Foco e teclado:** todo elemento interativo é alcançável por teclado e apresenta foco visível com a semântica `--tk-focus`/`--tk-focus-ring`. Não usar somente `:focus` para esconder o indicador de teclado.
- **Semântica e nome:** preferir elemento HTML nativo; quando Radix for necessário, manter papel, estado e nome acessível. Ícones acionáveis recebem rótulo acessível.
- **Alvo:** ações de toque novas ou alteradas medem pelo menos 44 × 44 px, salvo exceção documentada e revisada por UX/QA.
- **Legibilidade:** corpo público em torno de 16px; informação principal do admin em 13–14px. Metadados menores exigem justificativa e revisão; não copiar cegamente os menores rótulos do protótipo. Títulos longos, zoom e reflow não podem truncar informação.
- **Cor e contraste:** contraste AA é obrigatório quando aplicável; cor nunca pode ser o único sinal de estado, erro ou sucesso.
- **Formulários:** campos têm label associado, instruções e mensagens de erro identificáveis; a validação não depende apenas de cor ou placeholder.
- **Movimento:** animações não bloqueiam leitura ou tarefa e obedecem `prefers-reduced-motion`; duração e easing usam tokens do sistema.
- **Revisão humana:** automação detecta classes de problema, mas não substitui avaliação de hierarquia, legibilidade, intenção e fidelidade em desktop e mobile.

## 6. Responsabilidade, mudança e versionamento

| Decisão | Responsável | Evidência mínima |
|---|---|---|
| Prioridade, escopo e aceite | @po / @sm | Story Ready for Development com critérios verificáveis. |
| Token, compatibilidade ou nova biblioteca | @architect, com revisão @ux-design-expert | ADR ou decisão referenciada pela story. |
| API e implementação | @dev, com revisão @ux-design-expert | Código, testes e File List atualizada. |
| Acessibilidade e gates | @qa | Resultado dos comandos e verdict humano. |
| Push, PR e release | @devops | Pipeline e histórico de entrega. |

O contrato usa versionamento semântico. Mudança editorial ou esclarecimento é patch; novo padrão compatível é minor; remoção/renomeação de token ou quebra de API é major e exige plano de migração. A versão do contrato não altera valores runtime por si só.

## 7. Gates e evidências

Cada story deve selecionar os gates proporcionais à mudança e registrar seus resultados:

| Mudança | Evidência automatizada | Evidência humana |
|---|---|---|
| Documentação/contrato | `npm run validate-design-system`, links locais e `git diff --check` | Revisão UX/arquitetura do contrato. |
| Código de componente ou padrão | `npm run lint`, `npm run typecheck`, `npm run test:unit`, `npm run storybook:build`, `npm run test:a11y` | Estados, teclado e responsividade em desktop/mobile. |
| Rota autorizada | Gates acima mais `npm run build` e teste de rota aplicável | Jornada, conteúdo e decisão visual registrada. |
| Token ou estilo global | ADR/story de impacto antes de mudar; gates acima | Confirmação explícita de que não afeta escopo protegido. |

`npm run validate-design-system` é uma guarda estática: valida artefatos, uso direto de cor e os limites de auditoria. Achados transitórios devem ser exibidos como dívida ou bloquear quando a regra for mandatória; eles não podem ser apresentados como aprovação visual automática. Baselines e snapshots só podem ser atualizados por uma story que os autorize — e nunca para a LP excluída nesta fundação.

## 8. Manutenção incremental

A sequência executada está no [plano](../architecture/plano-implementacao-identidade-rh-2026-10.md) e na [Épica 22](../epics/epic-22-identidade-rh-publico-admin-portais.md). Use a [matriz de superfícies](matriz-superficies-identidade-rh.md) e o [G3](../qa/epic22-g3-identidade-rh.md) para manter a cobertura das rotas e dependências reais.


1. Criar uma story para cada mudança futura de superfície, começando por componentes e padrões compartilhados fora do escopo protegido.
2. Inventariar somente os consumidores autorizados, mapear aliases e riscos de regressão.
3. Migrar a menor unidade verificável, mantendo compatibilidade durante a transição.
4. Rodar gates, revisar visualmente e registrar o resultado antes de expandir para outra superfície.
5. Só propor remoção de alias depois de inventário completo, decisão arquitetural e plano reversível.

Este contrato declara migradas apenas as superfícies autorizadas e manifestadas na Épica 22. Mudanças futuras continuam seguindo o mesmo processo incremental.

## 9. Rastreabilidade

- Fonte de navegação documental: [README do front](README.md).
- Referência aprovada: [capturas e manifesto](reference/identidade-rh-2026-10-08/README.md).
- Decisão do novo ciclo: [ADR-017](../architecture/adr-017-identidade-visual-rh-cursos.md).
- Governança e remoções: [registro documental](registro-documental-2026-10.md).


- Story de fundação: [`2026-09-15-design-system-v2-fundacao-contrato-rh-cursos.md`](../stories/2026-09-15-design-system-v2-fundacao-contrato-rh-cursos.md)
- Arquitetura: [`adr-014-redesign-trust-keith.md`](../architecture/adr-014-redesign-trust-keith.md)
- Objetivos e qualidade: [`modernizacao-ui-2026.md`](../prd/modernizacao-ui-2026.md)
- Rastreabilidade do produto: [`traceability-matrix.md`](../prd/traceability-matrix.md)
- Tokens runtime: `src/design-tokens/tokens.css`
- Primitivas e padrões: `src/components/ui/` e `src/components/patterns/`

## Change Log

| Data | Versão | Mudança |
|---|---:|---|
| 2026-09-15 | 2.0.0 | Contrato fundacional RH Cursos: precedência, tokens, componentes, acessibilidade, governança, gates e exclusão explícita da LP Departamento Pessoal do Zero. |
| 2026-10-08 | 3.0.0 | Direção alvo RH Cursos aprovada nas prévias, planejamento público/admin/auth/portais, escopo de coexistência, documentação consolidada e referências versionadas; runtime não migrado. |
| 2026-10-08 | 3.1.0 | Identidade implementada e validada localmente nas superfícies autorizadas; baseline e campanha protegida preservados; release pendente de G4/G5. |
