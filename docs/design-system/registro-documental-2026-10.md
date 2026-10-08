# Registro documental do frontend — revisão de 08/10/2026

**Estado:** documentação consolidada e runtime migrado nas superfícies autorizadas; G3 local aprovado, publicação pendente. **Decisão:** [ADR-017](../architecture/adr-017-identidade-visual-rh-cursos.md). O [índice canônico](README.md) define a ordem de leitura e a responsabilidade de cada fonte.

## Fontes ativas

| Grupo | Documento(s) | Tratamento |
|---|---|---|
| Instruções e entrada | `AGENTS.md`, `README.md`, `docs/CONTRIBUTING.md` | Links para o contrato/planejamento; removidas orientações atuais de Mantine e links de setup inexistentes |
| Arquitetura | `docs/ARCHITECTURE.md`, `frontend-feature-first-architecture.md` | Mapa do código real, stack e responsabilidade das views/features |
| Contrato | `docs/design-system/DESIGN.md` v3 | Direção alvo RH, baseline atual distinto, tokens/portais/LP/compatibilidade preservados |
| Planejamento e estado | Plano, Épica 22, G3, readiness e `docs/STORY-BACKLOG.md` | 21 entregas em Ready for Review local, dependências, gates, limites e rollback; G4/G5 abertos |
| Mapa | `matriz-superficies-identidade-rh.md` | Rotas, arquivos e validação; 31 páginas autorizadas e 5 entradas protegidas |
| Referência aprovada | `reference/identidade-rh-2026-10-08/` | Capturas/análises congeladas e manifesto SHA-256 |
| Domínio editorial | `docs/blog-editorial-architecture.md` | Ponteiro ao novo ciclo de apresentação; contratos de conteúdo/persistência preservados |
| Produto/UI | `docs/prd/user-interface-enhancement-goals.md`, constraints/requirements, `docs/front-end-spec-consultoria.md` | Requisitos visuais sincronizados ao alvo; funcionalidades e fontes reais preservadas |
| Acessibilidade | Checklist, roadmap e regra de botão de ícone | Substituídas exigências estéticas antigas e PASS/certificação presumidos por evidência por superfície |
| Desenvolvimento | `docs/guides/frontend-development.md`, `tests/baseline/README.md` | Setup, mapa, verificações e distinção entre captura histórica e comparação visual efetiva |

## Fontes preservadas com classificação

| Família | Motivo | Uso correto |
|---|---|---|
| ADR-014, PRD modernização, matriz de rastreabilidade de produto | Histórico e garantias funcionais ainda úteis | Contexto datado; novo alvo em ADR-017/DESIGN v3 |
| Descoberta de sistema/dívida técnica de junho | Evidência da fase e links de histórias | Não usar Mantine ou métricas antigas como estado atual |
| 19 specs `public-specs/` e `admin-specs/` | Geradas por `scripts/build-fidelity-specs.mjs` | Baseline legado com aviso emitido pelo gerador; não editar saída à mão |
| `.dc.html`, `reference/*.html`, `_ds_bundle.js`, `_ds_manifest.json`, `styles.css` | Consumidores nos geradores/harness de fidelidade | Preservar até migração dos consumidores; não são o novo alvo visual |
| Specs/matrizes de redesign e sign-offs anteriores | Rastreabilidade, comparações e evidência datada | Não transferir PASS antigo à Épica 22 |
| `docs/checklists/qa-review.md` | Avaliação de junho, apesar do diretório checklist | Aviso histórico; usar checklist atual e gates da Épica 22 |
| Índice de decision logs | `docs/history/decisions/decision-logs-index.md` é gerado por ferramenta | Não editar a saída antiga à mão; decisão do novo ciclo registrada em ADR-017 |
| Stories/épicas concluídas, auditorias, gates e relatórios | Histórico de produto/qualidade | Não reabrir tarefas ou copiar diretrizes estéticas superadas automaticamente |
| Tokens JSON/DTCG/YAML e docs de intercâmbio | Descrevem baseline runtime ou histórico | Atualizar junto à story de tokens; não fingir que o target já está instalado |
| Snapshots e testes visuais | Consumidos por testes existentes | Mudança só por story, após comparação e decisão de aceite |

A revisão atualiza documentos ativos e a classificação das fontes; não reescreve todas as histórias concluídas para apagar o contexto original. Essa separação evita documentação duplicada e preserva evidências necessárias.

## Exclusões executadas

| Arquivo excluído | Evidência de ausência de uso | Substituto |
|---|---|---|
| `docs/design-system/RH Cursos Home.html` | Export Bundled Page redundante; sem consumidor executável nem fonte do gerador de referências | `RH Cursos Home.dc.html`, `RH Home Sections.dc.html` e `reference/home.html` continuam existentes |
| `docs/design-system/_adherence.oxlintrc.json` | Regra do pacote externo; sem oxlint/runtime/script/CI consumidor | ESLint do projeto, validador DS, DESIGN v3 e checklist |

Busca de consumidores feita no checkout ativo, incluindo scripts, testes, código, `package.json` e CI; outras worktrees não foram alteradas. Paths/hash/tamanho e backup estão em [manifesto de limpeza](limpeza-documental-2026-10.json). Menções a esses nomes neste registro/ADR são o histórico da exclusão, não uma dependência executável.

Backup dos conteúdos documentais anteriores, inclusive alterações locais existentes: `site_1.0/outputs/plano-layout-rh-2026-10-08/documentacao-front-antes-da-revisao.zip`. É recuperação fora da árvore ativa de docs, não fonte normativa concorrente. A auditoria detalhada está em `outputs/plano-layout-rh-2026-10-08/auditoria-documental.md`.

## Zona de remoção intencional

Não recriar o export Home empacotado nem a regra oxlint externa por copiar pacotes antigos. Só reconsiderar se uma nova story demonstrar um consumidor necessário e não atendido pela fonte canônica.

Arquivos de baseline que ainda têm consumidores não estão nesta zona. A retirada futura exige alterar o gerador/harness/teste, validar equivalência e atualizar o manifesto/registro. Apagar fontes para evitar uma falha de fidelidade não conclui a migração.

## Validação da revisão

Links, cobertura da matriz, hashes, diff documental e guarda estática do DS foram conferidos no candidato. Lint allowlisted, typecheck, unidades, banco, E2E, Storybook, build e budgets estão no [relatório G3](../qa/epic22-g3-identidade-rh.md); isso não equivale a release.
