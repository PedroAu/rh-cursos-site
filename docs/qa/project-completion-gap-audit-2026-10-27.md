# Auditoria das lacunas para 100% — 27/10/2026

## Estado objetivo

| Dimensão | Estado | Evidência |
| --- | ---: | --- |
| Código/checklist do release | 100% | pipeline, testes, build, migrations, deploy e smoke verdes |
| Candidato local pós-release | 100% dos gates executados | Story 17.11 implementada; lint, typecheck, unit, DB, build e E2E do blog verdes |
| Prontidão de produção do candidato | bloqueada | commits locais, migration `20261027130000` e frontend ainda não promovidos |
| Disposição formal | 100% | 176 de 176 histórias classificadas |
| Histórias `Done`/`Approved` | 85,8% | 151 de 176 |
| Decisões de produto diferidas | 4 histórias | dependem de escolhas que alteram schema, comportamento ou operação |
| Review gates humanos | 21 histórias | Épica 22 pronta tecnicamente, sem sign-off humano final |
| Homologação comercial real | 0 de 2 | nenhuma nova cobrança nem mensagem real autorizada com parâmetros completos |

## Fechamento técnico reconciliado

### Higiene de cursos e turmas — concluída

Arquivo: [`2026-07-14-cursos-turmas-higiene-consistencia.md`](../stories/2026-07-14-cursos-turmas-higiene-consistencia.md)

`featuredCourseIds` já estava ausente do formulário e foi removido do tipo, mappers e fixtures. `featured` permanece porque persiste como `destaque` e aparece no cartão público. `price` e `notes` de turma estão expostos no formulário e persistem no banco. A story passou para `Done` sem introduzir comportamento de produto novo.

## Fila de decisões de produto

### 1. Épica 17 — coerência de dados e conteúdo

Arquivo: [`2026-07-14-epica17-coerencia-dados-admin-publico.md`](../stories/2026-07-14-epica17-coerencia-dados-admin-publico.md)

| Decisão | Opções | Recomendação |
| --- | --- | --- |
| D3 — depoimentos | ampliar `avaliacao`; ou tabela dedicada | tabela `depoimento` dedicada, com consentimento e auditoria |
| D4 — imagem do blog | usar nos cards; ou remover do admin | usar nos cards com fallback acessível e política de dimensão |
| duas turmas com preço zero | herdar preço-base; ou gravar preço explícito na turma | confirmar que zero significa herança; nenhuma alteração automática |

D1 foi encerrada por remoção de `featuredCourseIds`; D2 foi implementada pelo ADR015-F3 com `text[]`. A auditoria remota somente leitura encontrou zero leads/rating elegíveis para limpeza e duas turmas com preço zero, preservadas para revisão no relatório [`epic17-production-data-audit-2026-10-27.md`](epic17-production-data-audit-2026-10-27.md). CRUD de conteúdo público, números reais da Home e curadoria do blog já estão concluídos no candidato local. Restam a decisão/implementação de depoimentos (D3), a conclusão de categorias/imagem do blog (D4 para a parte visual) e a decisão comercial sobre os dois preços zero. Esses avanços locais ainda não estão em produção.

### 2. Conteúdo de consultoria no admin

Arquivo: [`2026-08-03-consultoria-conteudo-admin.md`](../stories/2026-08-03-consultoria-conteudo-admin.md)

| Decisão | Opções | Recomendação |
| --- | --- | --- |
| taxonomia editorial | blocos livres; ou schema fixo | schema fixo de título, subtítulo, destaques e CTAs |
| histórico | versionamento completo; ou versão publicada atual | versão atual com audit log; versionamento editorial pode ser evolução futura |

### 3. Recursos avançados do portal do aluno

Arquivo: [`2026-08-03-portal-aluno-recursos-avancados.md`](../stories/2026-08-03-portal-aluno-recursos-avancados.md)

| Decisão | Opções | Recomendação |
| --- | --- | --- |
| certificado | automático; ou emissão aprovada pelo admin | emissão após conclusão e aprovação administrativa |
| materiais | storage privado próprio; ou provedor externo | Supabase Storage privado com URL assinada curta |
| suporte | provedor externo; ou fila interna | fila interna por inscrição antes de integrar fornecedor |

### 4. Operações do portal do instrutor

Arquivo: [`2026-08-03-portal-instrutor-operacoes.md`](../stories/2026-08-03-portal-instrutor-operacoes.md)

| Decisão | Opções | Recomendação |
| --- | --- | --- |
| presença | por dia; por aula; ou percentual agregado | por encontro/aula, com autoria e horário |
| comunicação | e-mail/Telegram; ou interna | comunicação interna primeiro, sem disparo externo implícito |
| conclusão/certificado | automática por presença; ou aprovação | regra de presença mais aprovação administrativa |

## Gate humano da Épica 22

As stories 22.0 a 22.20 estão implementadas, testadas e publicadas, mas permanecem em `Review Gate Deferred`. Fechá-las exige uma decisão humana explícita sobre:

1. identidade visual e equivalência com as referências;
2. navegação e conteúdo nas rotas públicas, admin e portais;
3. sessão manual com leitor de tela e zoom nativo a 200%, ou aceite formal da evidência automatizada equivalente;
4. divergência entre LCP simulado e comportamento de campo, mais plano de observação de INP;
5. sign-off final da release e do rollback.

Nenhum teste automatizado substitui esse aceite editorial, visual e operacional.

O pacote revisável, com 22 capturas persistentes, hashes e opções de decisão, está em [`epic22-human-signoff-2026-10-27.md`](epic22-human-signoff-2026-10-27.md).

## Gates comerciais externos

| Gate | Parâmetros mínimos | Estado |
| --- | --- | --- |
| cobrança real | produto, valor, pagador autorizado, ambiente e critério de estorno | não fornecidos |
| envio real | canal, destinatário/coorte, conteúdo aprovado, limite e janela | não fornecidos |

Deploy, secret configurado, resposta HTTP segura ou dry-run não comprovam recebimento de pagamento nem entrega/leitura de mensagem.

## Próxima decisão humana mínima

Para liberar implementação das quatro histórias diferidas, basta aprovar ou alterar as recomendações das tabelas acima. Para elevar as 21 stories da Épica 22 a `Done`, é necessário registrar o sign-off humano do pacote visual/operacional. Cobrança e envio reais continuam sendo autorizações separadas e parametrizadas.
