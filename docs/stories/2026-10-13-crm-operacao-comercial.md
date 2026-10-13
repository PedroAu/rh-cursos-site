---
status: Done
story: "CRM-01"
title: "CRM — oportunidades, atividades e visão comercial"
---

# CRM-01 — oportunidades, atividades e visão comercial

## Status

Done

CRM publicado em [www.rhcursos.com.br/admin/crm/](https://www.rhcursos.com.br/admin/crm/), runtime `33d64fb`, Worker `5ad3c4cb-5f14-4f47-9942-a405e2f5cb0d`. Migração exclusiva aplicada; 1150 unidades, 81 asserções SQL, build completo e quatro jornadas reais via npm test passaram. Smoke e sessão administrativa real confirmaram o workspace no domínio. A PR 58 permanece aberta, com CI em curso; Done representa esta implementação/publicação, sem declarar merge.

**Publicação autorizada e executada em 13/10/2026.** O pedido cobriu migração CRM, validação com sessão real e publicação. A versão foi preparada em `.worktrees/crm-operacao-release`, a partir de `origin/main` em `4e5ca319a9d1ecc552c879090542316e4b621812`, com alterações CRM selecionadas. Migração `20261013120000` e frontend foram publicados; o [gate de release](../qa/gates/2026-10-13-crm-release.md) identifica ambiente, artefato e resultados.

**Autoridade da versão de publicação:** `/Users/pedroaugusto/Documents/RH Cursos/site_1.0/.worktrees/crm-operacao-release` e o commit/artefato registrado no [gate de release](../qa/gates/2026-10-13-crm-release.md). O checkout `rh-cursos-site` contém outros trabalhos e contratos de autorização anteriores; não é a versão desta publicação. O backport de API/testes dependente do guard MFA novo foi retirado desse checkout para preservar compatibilidade, sem copiar dependências globais.

## Executor Assignment

```yaml
executor: "@dev"
quality_gate: "@qa"
support:
  - "@architect"
  - "@po"
  - "@data-engineer"
quality_gate_tools:
  - testes de modelo, validação e handlers CRM
  - testes de banco com JWT, RLS, auditoria e concorrência
  - teste de jornada CRM e regressão Leads no ambiente isolado
  - teclado, Axe e responsividade
  - lint, typecheck, build e design-system
```

## Story

**Como** pessoa administradora comercial da RH Cursos, **quero** organizar oportunidades relacionadas aos meus contatos, registrar atividades e acompanhar o funil com valores e prazos reais, **para** priorizar a próxima ação e acompanhar a previsão comercial sem perder o histórico dos leads existentes.

## Origem e escopo

Pedido do usuário em 13/10/2026: enriquecer o CRM administrativo com práticas de Salesforce, HubSpot e Pipedrive, usando ECC. A pesquisa considera documentação pública e comportamento documentado; não extrai código proprietário nem promete paridade completa com essas plataformas.

A iniciativa acrescenta contratos próprios para as capacidades antes omitidas pela Story 22.14. O CRUD e a timeline em `/admin/leads` continuam existentes. `/admin/crm` oferece oportunidades e atividades; o registro atual em `public.lead` continua sendo a fonte do contato. A arquitetura e o mapa das referências estão em [crm-operacao-comercial.md](../architecture/crm-operacao-comercial.md).

## Acceptance Criteria

1. **Domínio e preservação de Leads**
   - `/admin/leads` mantém CRUD, busca/filtros, seleção, CSV e timeline existentes.
   - `/admin/crm` aparece na navegação administrativa; aluno/instrutor não recebem acesso.
   - Uma oportunidade possui título, `lead_id` válido, pipeline, estágio, valor em centavos, probabilidade explícita, responsável opcional, previsão de fechamento, motivo de perda e versão.
   - A nova migração acrescenta `crm_deals`, `crm_activities` e `crm_deal_events` sem alterar o esquema ou os enums de `public.lead`.

2. **Funil e lista coerentes**
   - Funil e lista representam os mesmos IDs, filtros e dados persistidos.
   - Pipelines: `course`, `in_company`, `consulting`. Estágios: `qualification`, `proposal`, `negotiation`, `won`, `lost`.
   - Busca textual e filtros de pipeline, responsável e prioridade não criam cópias locais de oportunidades.
   - Exportação CSV usa a seleção filtrada e mantém neutralização de fórmulas em células controladas por usuário.
   - Criar/editar e mudar estágio persistem por API; a UI anuncia sucesso somente após resposta válida. `lost` exige motivo de perda.
   - Valor aceita centavos inteiros não negativos; probabilidade aceita inteiro entre 0 e 100 nas etapas abertas. Ganho normaliza probabilidade para 100 e perda para 0; ao sair de perda, o motivo é limpo. Ausência de responsável/data não vira um valor operacional fictício.

3. **Contato, atividades e histórico associados**
   - O detalhe mostra o contato associado e permite registrar `call`, `email`, `meeting`, `task` e `note`, com texto, prazo opcional e conclusão persistida.
   - Concluir atividade persiste a alteração; erro preserva texto e seleção do formulário para nova tentativa.
   - Histórico da oportunidade contém eventos reais de criação/edição/estágio e atividade, com data e autor quando disponíveis. O detalhe também apresenta a timeline existente do lead associado, preservando a fonte e o significado de cada histórico.
   - Registrar atividade de email/chamada/reunião é um registro manual; a UI não afirma envio, ligação, agendamento externo ou entrega.

4. **Indicadores explicáveis**
   - Quantidade/valor de oportunidades abertas, valor ganho e previsão ponderada são calculados dos registros carregados, com rótulos que esclarecem seu universo.
   - Abertas são `qualification`, `proposal`, `negotiation`; previsão ponderada soma `amount_cents × probability / 100` apenas dessas abertas. Ganho/perda não é recebimento/pagamento.
   - Atividade vencida exige prazo passado e conclusão ausente. Oportunidade sem próxima atividade exige ausência de atividade pendente associada.
   - Inatividade usa relógio e datas persistidas, com limiar inicial de 7 dias selecionável em 7/14/30; notas/completude de atividade atualizam a referência de interação. Não representa pontuação de IA ou verdade sobre chance de venda.
   - Lista vazia ou base indisponível não recebe indicadores de exemplo. Paginação/contagem e coleção de atividades truncada são explícitas; cobertura parcial não permite afirmar ausência global de próxima atividade.

5. **Autorização em todas as camadas**
   - Página e API restringem o CRM a administradores conforme sessão SSR e guard canônico `requireServerRole`, incluindo garantia MFA. Banco/RPC também bloqueiam acesso direto sem papel/garantia válidos, usando helper isolado CRM sem alterar autorização de outros módulos.
   - Handlers CRM usam cliente da sessão JWT para leitura/mutações. Nenhuma mutação CRM usa service role ou concede acesso a anônimo, aluno ou instrutor.
   - RLS cobre as três tabelas; RPC valida autorização e relações válidas, mesmo quando chamada diretamente por cliente autenticado.
   - Autor dos eventos deriva da sessão; o cliente não escolhe identidade de auditoria.
   - Respostas privadas usam `no-store`; erros/logs não divulgam credenciais ou dados de contato desnecessários.

6. **Consistência e concorrência**
   - Cada mutação de oportunidade e seu evento são atômicos; falha de auditoria reverte a mutação.
   - Edição/transição inclui versão esperada e incrementa `version`. Requisição obsoleta retorna conflito `409` sem sobrescrever alteração mais recente.
   - A UI mantém alterações digitadas após conflito e oferece atualização explícita dos dados.
   - Atividades são criadas/concluídas por RPC com evento associado; não há mensagem de sucesso sem persistência.
   - Criação com ID de requisição reutilizado não duplica oportunidade/atividade/evento; a repetição só é aceita se corresponde à mesma criação. Concluir uma atividade já concluída é idempotente.

7. **Configuração e estados reais**
   - Sessão ausente/expirada retorna `401`; papel sem acesso, `403`; input inválido, `400`; registro ausente, `404`; conflito, `409`.
   - Configuração ou migração CRM ausente retorna `503` com mensagem clara de indisponibilidade/configuração. Erro de backend recebe tratamento recuperável sem mascarar como lista vazia.
   - UI cobre carregamento, vazio, erro, indisponível, salvando e conflito com nomes acessíveis.

8. **Identidade e acessibilidade**
   - Reutilizar tokens e primitivas RH do [DESIGN v3](../design-system/DESIGN.md), sem biblioteca concorrente ou alteração global de tema.
   - Formularios, filtros, detalhe e mudança de estágio funcionam por teclado; foco visível/restaurado, rótulos e erros claros; estado não depende somente de cor.
   - 375/768/1440 px evitam overflow da página; funil pode ter região de scroll interna identificada.
   - Nenhuma leitura/alteração/captura dos prefixos protegidos da LP Departamento Pessoal do Zero.

9. **Verificação e limites de entrega**
   - Contratos de API/RPC funcionam por comandos autenticados antes de depender da UI, conforme CLI First.
   - Testes cobrem valores/probabilidade inválidos, associação inválida, motivo de perda, cálculo ponderado, atividades vencidas, 401/403/409/503, atomicidade/auditoria e RLS.
   - Gates aplicáveis e jornada local são registrados com resultado e ambiente. `Ready for Review` somente após evidência; ausência de execução permanece pendência.
   - O pedido posterior de 13/10 autoriza migração CRM, sessão real e publicação do candidato selecionado. Registrar cada ação e resultado antes de declará-la realizada. Contatos externos, envios e automações comerciais permanecem fora desse pedido.

## Tasks / Subtasks

- [x] Registrar escopo, arquitetura, fontes e critérios de aceitação.
- [x] Implementar tabelas/RLS/RPC e testes de banco em ambiente isolado. (AC 1, 5, 6, 7)
- [x] Implementar contratos, validação, cliente JWT e APIs CRM. (AC 2, 3, 5, 6, 7)
- [x] Implementar modelos de funil, métricas e prioridades explicáveis. (AC 2, 4)
- [x] Implementar `/admin/crm`, navegação, formulários e detalhe associados. (AC 1, 2, 3, 8)
- [x] Verificar falhas de contrato, persistência e concorrência no banco isolado. (AC 5, 6, 7)
- [x] Executar gates locais disponíveis e registrar evidências/limites. (AC 8, 9)
- [x] Concluir verificação com SSR + API Supabase real no servidor de desenvolvimento isolado, incluindo Leads/CRM e papéis/MFA.
- [x] Executar build de produção completo com prerender no ambiente configurado do candidato limpo.
- [x] Atualizar OpenAPI, arquitetura, matriz de superfícies, operação e File List com arquivos efetivos.
- [x] Disponibilizar o conjunto para revisão local com lacunas explicitadas.
- [x] Registrar autorização de migração CRM, sessão real e publicação em 13/10/2026.
- [x] Preparar candidato isolado a partir de `origin/main`, portar somente contratos CRM e revisar dependências da base.
- [x] Alinhar API CRM ao guard canônico de MFA e verificar testes de autorização antes de mutação.
- [x] Validar helper CRM de banco/RLS/RPC com MFA antes da migração alvo.
- [x] Aplicar somente migração CRM `20261013120000` em produção e registrar postflight aprovado.
- [x] Validar operações CRM com sessão real em desenvolvimento: quatro jornadas PASS, zero skips, com persistência HTTP/SSR.
- [x] Concluir gate npm test focado nas quatro jornadas reais com bundle compilado: 4/4 PASS, zero skips, 49,5 s.
- [x] Publicar runtime `33d64fb` e verificar smoke/sessão real no domínio de produção.

## Testing

- Modelo/validação: enums, centavos, probabilidade, data/motivo de perda, ponderação, corte temporal e neutralização CSV.
- Handlers: sessão/papel, input inválido, ausente, conflito, migração ausente e erro de backend.
- Banco local: RLS anônimo/admin/outros papéis, `auth.uid()` no audit, FK de contato/responsável, RPC atômica e atualização obsoleta.
- UI/jornada: criar oportunidade de contato real de fixture isolada, editar, transicionar, registrar/concluir atividade, revisar histórico, recarregar e verificar persistência.
- Regressão: CRUD/timeline de Leads e navegação por papel; teclado/Axe/375/768/1440 px.
- Gates: `git diff --check`, lint, typecheck, unidades/banco aplicáveis, build, validator DS e budgets conforme scripts existentes. Suítes de navegador usam allowlist autorizada e guarda de ambiente gravável.

## File List

- `app/admin/crm/page.tsx`
- `app/api/admin/crm/route.ts`
- `app/api/admin/crm/deals/route.ts`
- `app/api/admin/crm/deals/[dealId]/route.ts`
- `app/api/admin/crm/activities/route.ts`
- `app/api/admin/crm/activities/[activityId]/route.ts`
- `src/features/admin/crm/types.ts`
- `src/features/admin/crm/schemas.ts`
- `src/features/admin/crm/server.ts`
- `src/features/admin/crm/api-auth.ts`
- `src/features/admin/crm/model.ts`
- `src/features/admin/crm/client.ts`
- `src/features/admin/crm/crm-page.tsx`
- `src/features/admin/crm/deal-editor.tsx`
- `src/features/admin-shell/config/admin-navigation.ts`
- `supabase/migrations/20261013120000_crm_operacao_comercial.sql`
- `supabase/tests/database/crm-operacao-comercial.test.sql`
- `scripts/crm.mjs`
- `scripts/test-db-crm-concurrency.mjs`
- `src/__tests__/features/crm-schemas.test.ts`
- `src/__tests__/features/crm-server.test.ts`
- `src/__tests__/app/api/admin-crm-route.test.ts`
- `src/__tests__/features/crm-model.test.ts`
- `src/__tests__/features/crm-page.test.tsx`
- `src/__tests__/features/crm-deal-editor.test.tsx`
- `src/__tests__/scripts/crm-cli.test.ts`
- `tests/crm-real-session.spec.ts`
- `docs/stories/2026-10-13-crm-operacao-comercial.md`
- `docs/architecture/crm-operacao-comercial.md`
- `docs/operations/crm-operacao-comercial.md`
- `docs/api/openapi.yaml` (adição CRM; demais alterações anteriores preservadas)
- `docs/design-system/matriz-superficies-identidade-rh.md` (extensão datada `/admin/crm`; baseline preservado)
- `docs/qa/gates/2026-10-13-crm-release.md` (gate mantido pelo responsável de publicação)
- `package-lock.json` (patch pontual `proxy-addr` 2.0.8)

## Dev Agent Record

### Evidence

A versão publicada é o runtime `33d64fb` da worktree isolada, Worker `5ad3c4cb-5f14-4f47-9942-a405e2f5cb0d`. O [gate de release](../qa/gates/2026-10-13-crm-release.md) consolida logs, ambiente, commit/artefato, backup e rollout. Atualizações documentais posteriores não mudam o identificador desse runtime.

| Verificação atual | Resultado e alcance |
|---|---|
| Unidades | 1150/1150 PASS em 135 arquivos. |
| Build e contratos | Build completo Next/OpenNext, typecheck, lint, design-system e OpenAPI PASS; 28 rotas reconciliadas. Lint registra um aviso preexistente em CourseCheckout. |
| Worker | Dry-run de 2504,80 KiB gzip, dentro do limite de 3 MiB. Seis secrets exigidos presentes, sem extração de valores. |
| Revisão | CodeRabbit final: zero CRITICAL/HIGH e cinco minor avaliadas. Limites de formulário, CLI HTML 502, grants, helper e documentação reconciliados. PATCH válido sem diferença pode registrar evento/incrementar versão; melhoria futura no backlog. |
| Dependências | Patch transitivo `proxy-addr` 2.0.8 removeu o crítico preexistente; 29 HIGH e sete MODERATE herdadas permanecem. |
| SQL e concorrência | 81/81 pgTAP PASS em `crm_qa_20261013_mfa`; uma gravação confirma e outra recebe `40001`, versão 2 e dois eventos. RLS/RPC confere usuário, perfil e Auth metadata frescos; permite AAL2 ou AAL1 sem fator verificado. |
| Produção — migração | Aplicada somente `20261013120000`. Postflight confirmou migração registrada, três RLS/policies de garantia, seis definers com search_path seguro, EXECUTE authenticated sem anon/service_role, ausência de DML direto e auditoria append-only. As tabelas estavam vazias. Evidência: `site_1.0/outputs/crm-operacao-2026-10-13/release/postflight-result.json`. |
| Sessão real — servidor de desenvolvimento isolado | **4/4 PASS, zero skips**, sem mocks de Auth/PostgREST/SSR: criação/edição persistidas, CAS 200/409, atividades/conclusão/reabertura, auditoria/autoria e Leads; sem sessão bloqueado; aluno/instrutor HTTP 403, RLS vazia e RPC 42501; MFA AAL1 bloqueado e TOTP/AAL2 HTTP 200/RPC aceito. |
| Sessão real — bundle compilado | `npm test -- tests/crm-real-session.spec.ts --project=functional`: TypeScript, build Next completo e 4/4 jornadas PASS, zero skips, 49,5 s. |
| Publicação e smoke | Worker publicado com 100% do tráfego; `npm run verify:workers` PASS: home 200/headers, admin 307, apex 308; CRM sem sessão 307 e APIs 401/no-store. |
| Sessão real — produção | CRM carregou cinco visões, zero oportunidades reais e contatos existentes. Nova oportunidade abriu com 1001 opções (placeholder + 1000 leads); formulário cancelado sem mutação de negócio. Captura: `site_1.0/outputs/crm-operacao-2026-10-13/release/crm-producao.jpg`. Gravações/MFA foram verificadas no ambiente isolado. |

SHA-256 da migração final: `9cfd2a1b587ac2cdf15a313cc0b21c6210c2644ccf80179ec7026f413515764b`.

A revisão de apresentação anterior aprovou fluxos, teclado, scroll interno e auditorias Axe, usando harness isolado com fixtures; não constitui certificação WCAG nem baseline comparativo de produção. Histórico da preparação, inclusive os resultados de 27 rotas no checkout original e suas limitações de build, permanece no relatório `site_1.0/outputs/crm-operacao-2026-10-13/QA-REPORT.md` e no changelog. Esses resultados não substituem o gate atual do candidato.

### Completion Notes

CRM implementado com oportunidades, atividades, métricas de recorte, auditoria, versão/CAS, JWT, MFA e RLS. Migração exclusiva e runtime publicados, com smoke e sessão administrativa no domínio aprovados. Carteira inicia vazia e contatos existentes são preservados. Código na [PR 58](https://github.com/PedroAu/rh-cursos-site/pull/58), aberta para revisão/CI; merge não declarado.

## QA Results

**Done — publicação verificada.** Unidades, build, contratos, SQL/concorrência e quatro jornadas reais sobre bundle compilado passaram. Postflight confirma schema/permissões; smoke e leitura administrativa real confirmam o workspace em produção. Nenhuma gravação de teste ou comunicação externa ocorreu em produção. A PR/CI permanece aberta e a dívida herdada está documentada; esses limites não são apresentados como resolvidos. Evidência final no [gate de release](../qa/gates/2026-10-13-crm-release.md).

## Change Log

| Data | Versão | Descrição | Responsável |
|---|---:|---|---|
| 2026-10-13 | 0.1 | Escopo CRM-01, AC, arquitetura e pesquisa pública registrados para implementação local. | @architect / @po |
| 2026-10-13 | 0.2 | Contratos CRM reais no OpenAPI, RPCs/eventos/permissões documentados, matriz/operação/File List atualizados e evidência focada de banco/API registrada. | @architect / @po / @data-engineer |
| 2026-10-13 | 0.3 | Pacote disponibilizado em Ready for Review local com evidência de banco, concorrência, lint/typecheck/DS, fluxos/Axe e compilação; SSR real e prerender completo permanecem pendentes de ambiente. | @dev / @qa / @architect / @po |
| 2026-10-13 | 0.4 | Pedido de migração/sessão real/publicação registrado; candidato limpo origin/main, contratos CRM portados e compatibilidade MFA da API corrigida/testada. Migração/deploy não declarados executados. | @architect / @po / @devops |
| 2026-10-13 | 0.5 | Candidato consolidado com 1150 unidades, build completo, helper SQL final MFA e 81 pgTAP; origem autoritativa de publicação e compatibilidade do checkout original documentadas. Execução remota permanece no gate DevOps. | @architect / @po / @qa / @data-engineer |
| 2026-10-13 | 0.6 | Aplicação exclusiva da migração CRM em produção e postflight PASS registrados; sessão real em QA e deploy frontend pendente. Story preservada em Ready for Review. | @architect / @po / @devops |
| 2026-10-13 | 0.7 | Sessão real de desenvolvimento 4/4 PASS registrada; evidências atuais consolidadas, npm test do bundle compilado e deploy ainda pendentes. | @architect / @po / @qa |
| 2026-10-13 | 1.0 | npm test real 4/4 PASS; runtime 33d64fb e Worker publicados, smoke e sessão administrativa no domínio aprovados. Story Done; PR 58 aberta/CI em curso, sem merge declarado. | @architect / @po / @qa / @devops |
