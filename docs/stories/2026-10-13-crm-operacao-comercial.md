---
status: Done
story: "CRM-01"
title: "CRM — oportunidades, atividades e visão comercial"
---

# CRM-01 — oportunidades, atividades e visão comercial

## Status

**Done no escopo local em 26/10/2026.** Implementação CRM, API/RPC/RLS, concorrência, integração SSR real no Supabase local isolado, UI persistida e build completo com prerender passaram. Nenhuma migração remota, publicação ou ação comercial externa foi realizada.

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
   - Página, API e banco restringem o CRM a administradores conforme sessão SSR e `public.is_admin()` existentes.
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
   - Migração de produção, push, PR, deploy, contatos externos, envios e automações comerciais exigem sua decisão própria; esta story não declara essas ações realizadas.

## Tasks / Subtasks

- [x] Registrar escopo, arquitetura, fontes e critérios de aceitação.
- [x] Implementar tabelas/RLS/RPC e testes de banco em ambiente isolado. (AC 1, 5, 6, 7)
- [x] Implementar contratos, validação, cliente JWT e APIs CRM. (AC 2, 3, 5, 6, 7)
- [x] Implementar modelos de funil, métricas e prioridades explicáveis. (AC 2, 4)
- [x] Implementar `/admin/crm`, navegação, formulários e detalhe associados. (AC 1, 2, 3, 8)
- [x] Verificar falhas de contrato, persistência e concorrência no banco isolado. (AC 5, 6, 7)
- [x] Executar gates locais disponíveis e registrar evidências/limites. (AC 8, 9)
- [x] Concluir verificação com SSR + API Supabase real no ambiente isolado e regressão completa Leads/CRM.
- [x] Executar build de produção completo com prerender no ambiente configurado.
- [x] Atualizar OpenAPI, arquitetura, matriz de superfícies, operação e File List com arquivos efetivos.
- [x] Disponibilizar o conjunto para revisão local com lacunas explicitadas.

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
- `docs/stories/2026-10-13-crm-operacao-comercial.md`
- `docs/architecture/crm-operacao-comercial.md`
- `docs/operations/crm-operacao-comercial.md`
- `docs/api/openapi.yaml` (adição CRM; demais alterações anteriores preservadas)
- `docs/design-system/matriz-superficies-identidade-rh.md` (extensão datada `/admin/crm`; baseline preservado)

## Dev Agent Record

### Evidence

- Backend: 41/41 testes unitários nos três arquivos `crm-schemas`, `crm-server` e `admin-crm-route` — PASS, conforme execução do especialista backend nesta sessão.
- Banco: 65/65 asserções pgTAP de `supabase/tests/database/crm-operacao-comercial.test.sql` — PASS em `crm_qa_20261013`, banco descartável do container local `supabase_db_site-rh-cursos`, sem dados empresariais. Nenhuma migração no banco padrão ou remoto.
- Concorrência: `CRM_TEST_DB_NAME=crm_qa_20261013 node scripts/test-db-crm-concurrency.mjs` — PASS: duas sessões sobrepostas, um commit, uma rejeição `40001`, versão final 2 e dois eventos. A guarda exige banco local com prefixo `crm_qa_*`.
- Backend: typecheck completo e ESLint dos arquivos backend — PASS reportado na execução focada. Lint global e typecheck integrado final também passaram.
- `npm run docs:api:lint` — PASS.
- `npm run docs:api:check-drift` — PASS, 27 rotas reconciliadas.
- `node scripts/crm.mjs --help` — PASS sem sessão; ajuda lista as mesmas operações HTTP.
- Lint global, typecheck (três execuções) e validator de design-system — PASS registrados pelo executor principal nesta sessão.
- QA de navegador: 17 verificações de fluxo e 14 auditorias Axe, zero violações reportadas. A evidência de navegador não representa integração SSR real com Supabase.
- CLI: três testes de ajuda, header Origin/cookie da sessão e recusa de HTTP externo — PASS na suíte integrada final.
- `npm run test:unit` — PASS: 1052 testes em 121 arquivos. `npm run typecheck` integrado final — PASS. `npm run lint` global e `npm run validate-design-system` — PASS.
- QA final de layout: 9/9 verificações e sete auditorias Axe adicionais sem violações, incluindo scroll interno por teclado no funil e detalhe em 320/1440 px.
- Smoke Next real sem sessão: `/admin/crm` e `/admin/leads` retornam 307 para login; as APIs de carteira/histórico retornam 401 e `no-store`. Esses resultados não comprovam escrita autenticada.
- Build: usando as variáveis de `.env.example`, `NEXT_DIST_DIR=.next-playwright npx next build --webpack --experimental-build-mode=compile` — PASS de compilação. Esse modo não executa o prerender completo e não comprova build de produção publicável.

### Follow-up integrado — 26/10/2026

- tests/crm-real-integration.e2e.spec.ts: PASS com Supabase local isolado, sessão SSR real e browser. O ensaio persistiu oportunidade e atividade, confirmou atualização com versão 2, rejeitou escrita obsoleta com 409, confirmou quatro tipos de evento, renderizou o registro em /admin/crm e preservou-o após reload.
- npm run test:db: PASS em ambiente efêmero, com 29 arquivos, 525 asserções pgTAP e quatro ensaios de concorrência. O CRM produziu um commit, um conflito 40001, versão 2 e dois eventos.
- NEXT_PUBLIC_APP_URL passou a fazer parte do ambiente E2E gerado. A validação CRM usa a origem pública configurada, e não a URL interna reconstruída pelo Next, preservando a rejeição de origens externas e Fetch Metadata same-site/cross-site.
- next build com Supabase local configurado: PASS, incluindo prerender de 51 páginas estáticas/SSG e as rotas dinâmicas do CRM.

**Limite restante:** a evidência é local e isolada. Migração remota, smoke de produção, deploy, publicação e operação comercial continuam fora do escopo e exigem autorização separada. Nenhum PASS antigo da Épica 22 foi usado para substituir os gates desta story.

### Completion Notes

Banco/API implementados com cliente JWT, RLS admin, origem validada, RPCs atômicas, auditoria imutável, concorrência e retry controlado. OpenAPI reconcilia os cinco paths/seis operações do CRM. UI/modelos/CLI e documentação operacional estão no File List. Integração SSR real e build completo foram concluídos no ambiente local isolado. Nenhuma migração remota, envio ou publicação realizada.

## QA Results

**PASS local integrado.** API/banco, concorrência, SSR, persistência no browser e prerender completo foram verificados no Supabase local isolado. Isso não constitui aceite de produção nem autorização de release.

**Revisão independente @qa — 13/10/2026:** 10/10 unidades da UI real; 17/17 jornadas de navegador; 14 auditorias Axe sem violações detectadas; banco temporário `crm_qa_20261013` com 65/65 pgTAP e concorrência real CAS (um commit, um conflito 40001, versão final 2 e dois eventos). A revalidação do layout final confirmou as cinco etapas na mesma linha desktop, títulos locais de 16 px, scroll interno com teclado e ausência de overflow da página. Falhas 500/409 preservam rascunho; histórico recarrega após registrar atividade; paginação mescla IDs e dados truncados inibem alertas de ausência/inatividade. TypeScript completo e lint focado dos testes passaram. Relatório/capturas/manifesto: `site_1.0/outputs/crm-operacao-2026-10-13/QA-REPORT.md`. A prova de UI usa harness isolado com fixtures; sem baseline visual, a comparação de regressão permanece inconclusiva. Axe não constitui certificação, e mutação autenticada HTTP/SSR integrada permanece pendente.

## Change Log

| Data | Versão | Descrição | Responsável |
|---|---:|---|---|
| 2026-10-13 | 0.1 | Escopo CRM-01, AC, arquitetura e pesquisa pública registrados para implementação local. | @architect / @po |
| 2026-10-13 | 0.2 | Contratos CRM reais no OpenAPI, RPCs/eventos/permissões documentados, matriz/operação/File List atualizados e evidência focada de banco/API registrada. | @architect / @po / @data-engineer |
| 2026-10-13 | 0.3 | Pacote disponibilizado em Ready for Review local com evidência de banco, concorrência, lint/typecheck/DS, fluxos/Axe e compilação; SSR real e prerender completo permanecem pendentes de ambiente. | @dev / @qa / @architect / @po |
| 2026-10-26 | 1.0 | Reconciliação sobre origin/main; integração SSR/API/UI real, concorrência incorporada ao gate padrão do banco e build completo com prerender passaram. Story concluída no escopo local. | @aiox-master (Orion) |

