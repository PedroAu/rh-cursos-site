# CRM — arquitetura da operação comercial

**Data:** 13/10/2026. **Estado:** [Story CRM-01](../stories/2026-10-13-crm-operacao-comercial.md) Done; migração exclusiva e runtime `33d64fb` publicados em [www.rhcursos.com.br/admin/crm/](https://www.rhcursos.com.br/admin/crm/), Worker `5ad3c4cb-5f14-4f47-9942-a405e2f5cb0d`. Unidades/build/contratos/SQL e quatro jornadas reais no bundle compilado passaram; smoke e sessão real no domínio aprovados. PR 58 aberta com CI em curso, sem merge declarado.

**Evolução do pedido:** migração CRM, sessão real e publicação foram autorizadas pelo usuário em 13/10/2026. O candidato isolado `.worktrees/crm-operacao-release` parte de `origin/main` em `4e5ca319a9d1ecc552c879090542316e4b621812`. Aprovação existente permite avançar nos gates do resultado concreto; migração/deploy só são declarados após evidência.

**Fonte da versão publicada:** `/Users/pedroaugusto/Documents/RH Cursos/site_1.0/.worktrees/crm-operacao-release`, runtime `33d64fb`, com artefato/ambiente identificados no [gate de release](../qa/gates/2026-10-13-crm-release.md). A árvore original `rh-cursos-site` conserva trabalhos paralelos e autorização canônica anterior; não corresponde à versão publicada por esta iniciativa. Não copiar seu conjunto de alterações para o deploy.

O CRM acrescenta oportunidades, atividades, auditoria e uma visão de funil ao domínio de contatos existente. `/admin/leads` mantém sua operação atual; `/admin/crm` usa o mesmo contato em `public.lead` e acrescenta registros próprios. A separação permite várias oportunidades para o mesmo contato sem trocar o status da captação pelo estágio de uma negociação.

## 1. Referências e tradução para RH Cursos

Pesquisa de documentação pública oficial em 13/10/2026. As aplicações abaixo são decisões locais, não reprodução de código ou garantia de paridade com os produtos.

| Referência | Prática observada | Aplicação nesta entrega |
|---|---|---|
| [HubSpot: objetos e associações](https://knowledge.hubspot.com/records/understand-objects) | Contatos, negócios e atividades separados, com relações entre registros. | `public.lead` como contato, `crm_deals` como oportunidade e `crm_activities` associada à oportunidade. |
| [HubSpot: propriedades de negócios](https://knowledge.hubspot.com/properties/hubspots-default-deal-properties) | Valor, estágio, proprietário, fechamento, probabilidade e informações de atividade. | Campos explícitos para decisão humana, sem pontuação automática de IA. |
| [Pipedrive: visualização de pipeline](https://support.pipedrive.com/en/article/pipeline-view) | Negócios organizados visualmente pelas etapas da negociação. | Funil/lista sobre o mesmo conjunto de oportunidades; controle acessível de estágio. |
| [Pipedrive: inatividade de negócios](https://support.pipedrive.com/en/article/the-rotting-feature) | Sinal de negócio sem atualização há um período. | Prioridades derivadas de datas reais e atividade pendente; limite local documentado se adotado. |
| [Salesforce: métricas de Pipeline Inspection](https://help.salesforce.com/s/articleView?id=sales.pipeline_inspection_metrics_and_fields.htm&language=en_US) e [gestão de pipelines](https://help.salesforce.com/s/articleView?id=sf.pipeline_inspection_managing_pipelines_overview.htm&language=en_US&release=242.18.0&type=5) | Inspeção de oportunidades, valores e mudanças de pipeline. | Indicadores comerciais e histórico persistido de alterações; sem inferir conversão em pagamento. |
| [Salesforce: Forecasting Implementation Guide](https://resources.docs.salesforce.com/latest/latest/en-us/sfdc/pdf/forecasts.pdf) | Gestão de previsões sobre oportunidades e critérios de negócio. | Soma ponderada das oportunidades abertas, com fórmula visível e probabilidade informada. |

As páginas Salesforce Help dependem de renderização no navegador, e o PDF pode falhar no leitor web. A pesquisa da sessão do agente principal confirmou essas fontes; não são usadas para afirmar disponibilidade de uma edição/plano ou detalhes de implementação interna.

## 2. Fronteiras e stack

- Rotas Next.js existentes em `app/`; feature CRM em `src/features/admin/crm/`, com tipos, validação, seletores/modelos, servidor e apresentação separados conforme a complexidade.
- Shell administrativo existente e entrada de navegação própria. Sessão SSR e papel admin continuam verificados no servidor.
- Supabase/PostgreSQL atuais; migração nova, sem alteração do esquema de lead ou reinterpretação de `status_crm`.
- Radix + Tailwind + CVA e tokens RH existentes. Consultar [contrato visual](../design-system/DESIGN.md), [matriz](../design-system/matriz-superficies-identidade-rh.md) e [organização feature-first](frontend-feature-first-architecture.md).
- APIs/RPC são utilizáveis por comandos autenticados; a UI representa e registra decisões humanas sobre esses contratos. Nenhuma decisão comercial depende de automação da interface.
- Nenhum efeito sobre tokens/defaults globais e nenhum acesso aos prefixos protegidos da LP Departamento Pessoal do Zero.

## 3. Contrato de dados

| Entidade | Campos e invariantes |
|---|---|
| `public.lead` | Contato/origem/interesse atuais. Preservar IDs, campos, CRUD e timeline; não duplicar contato no CRM. |
| `crm_deals` | ID próprio; `lead_id` FK para `public.lead(id)`; `title`; `pipeline` (`course`, `in_company`, `consulting`); `stage` (`qualification`, `proposal`, `negotiation`, `won`, `lost`); `amount_cents` inteiro não negativo; `probability` inteiro 0–100; `owner_id` FK opcional para perfil; `expected_close` date opcional; `lost_reason` quando perdida; `version` inteira crescente; timestamps. |
| `crm_activities` | ID UUID próprio; `deal_id` FK à oportunidade; `kind` (`call`, `email`, `meeting`, `task`, `note`); `title` até 240 caracteres; `notes` opcional até 4000; `due_at` opcional com timezone; `completed_at` opcional; `created_by` e `created_at` conforme sessão/persistência. Contato é resolvido pelo vínculo da oportunidade. |
| `crm_deal_events` | Eventos append-only associados à oportunidade, com tipo, autor da sessão, data e detalhes necessários para explicar a alteração. Não é uma fila de envios externos. |

Proprietário é uma atribuição comercial, não autorização. Todos os administradores autorizados podem operar o CRM neste lote; escopo por equipe/dono fica em uma evolução própria. `owner_id` referencia `public.profiles(id)` (UUID), conforme schema verificado nesta sessão. O perfil não contém nome/email: uma RPC autorizada para admin resolve a lista de responsáveis a partir dos perfis e de `auth.users`, sem conceder leitura pública dessa tabela.

Não converter leads históricos automaticamente em oportunidades. Uma captação existente não prova negócio, valor, chance ou data de fechamento. O administrador cria a oportunidade a partir do contato e informa os valores.

## 4. APIs e persistência

| Operação | Contrato planejado |
|---|---|
| `GET /api/admin/crm` | `{ ok, data: { deals, activities, owners }, counts, pagination, truncated }`; oportunidades com `limit` padrão 100, máximo 200 e `offset` 0–1000000; atividades das oportunidades retornadas com cap 1000 e responsáveis cap 200. `counts.deals` é a contagem global autorizada; `counts.activities` descreve somente as oportunidades da página. |
| `GET /api/admin/crm/deals/[dealId]` | `{ ok, data: { events }, count, pagination }`; somente auditoria, eventos persistidos paginados com os mesmos `offset`/`limit`. Oportunidade inexistente retorna 404. |
| `POST /api/admin/crm/deals` | Criar oportunidade validada e evento em transação. |
| `PATCH /api/admin/crm/deals/[dealId]` | Editar/transicionar com `version` esperada e ao menos um campo editável; contato não pode ser reassociado; retorna `{ ok, data: { deal } }`. |
| `POST /api/admin/crm/activities` | Registrar atividade associada e evento real. |
| `PATCH /api/admin/crm/activities/[activityId]` | `{ completed: boolean }` conclui/reabre atividade e grava evento real; retorna `{ ok, data: { activity } }`. Repetição do estado atual não duplica evento. |

O cliente da API usa JWT da sessão Supabase. O guard verifica papel no servidor e retorna o próprio cliente autenticado para o CRM; não reutilizar o cliente service role de read models legados como autoridade de mutação. O comentário histórico de `requireAdminApi` sobre login HMAC não descreve automaticamente o layout SSR atual; conferir código em execução.

O guard `requireCrmAdminApi` verifica `auth.getUser()`, `requireServerRole(client, 'admin')` canônico e papel atual em `profiles`, de modo que uma despromoção bloqueia imediatamente. O mesmo guard de papel utilizado pelo layout exige garantia MFA: `(currentLevel, nextLevel)` deve ser `(aal1, aal1)` ou `(aal2, aal2)`; fator verificado em sessão AAL1 exige step-up e recebe 403, e falhas/dados de garantia inválidos falham fechado. Para POST/PATCH, `Origin` deve coincidir com a origem da URL; `Sec-Fetch-Site` igual a `cross-site` ou `same-site` é recusado. JSON máximo: 16384 bytes; campos extras são rejeitados.

`public.crm_has_admin_access()` aplica a restrição também a chamadas diretas PostgREST: `auth.uid()` válido, `public.is_admin()` e `auth.users.raw_app_meta_data.role = admin` fresco, junto de JWT AAL2 ou AAL1 sem fator MFA verificado. AAL ausente/desconhecido e metadata/perfil rebaixados retornam false. AAL2 continua permitido quando não há fator verificado, como no cálculo canônico de `nextLevel` do Auth SDK; não forçar rebaixamento da garantia. O helper é isolado ao CRM, sem alterar `public.is_admin()` global.

RPCs implementadas em `supabase/migrations/20261013120000_crm_operacao_comercial.sql` encapsulam a mutação e o evento na mesma transação, usando `SECURITY DEFINER`, `search_path = ''` e `crm_has_admin_access()`:

| RPC | Contrato |
|---|---|
| `crm_create_deal(p_id uuid, p_payload jsonb)` | Retorna JSON da oportunidade; valida contato não arquivado e responsável admin; grava `deal_created`. |
| `crm_update_deal(p_id uuid, p_version integer, p_patch jsonb)` | Retorna JSON com versão incrementada; grava `stage_changed` ou `deal_updated`. |
| `crm_create_activity(p_id uuid, p_payload jsonb)` | Retorna JSON da atividade associada; grava `activity_created`. |
| `crm_complete_activity(p_id uuid, p_completed boolean)` | Retorna JSON da atividade; grava `activity_completed` ou `activity_reopened` somente quando muda de estado. |
| `crm_list_owners()` | Retorna tabela `(id uuid, name text, email text)` somente com administradores. |

Todos os privilégios nas três tabelas CRM são revogados de `public`, `anon`, `authenticated` e `service_role`; depois, `authenticated` recebe somente SELECT das tabelas, execução das cinco RPCs e do helper booleano `crm_has_admin_access()`. `service_role` não mantém SELECT nem execução das funções CRM. As três policies SELECT usam esse helper, e cada RPC recusa acesso sem sua autorização. A auditoria possui trigger que bloqueia UPDATE/DELETE. As funções internas de validação/imutabilidade não são executáveis pelos clientes.

Eventos têm `actor_id = auth.uid()` e `occurred_at` persistido. `changes` usa `{ after }` em criação de negócio, `{ before, after }` em edição/estágio, `{ activity }` em criação de atividade e `{ activity_id, before_completed_at, after_completed_at }` em conclusão/reabertura. Campos internos de retry e `created_by` da oportunidade não fazem parte do JSON retornado/auditado.

Em edição, `UPDATE ... WHERE id = ... AND version = expected_version` (ou lock equivalente) incrementa `version`. Ausência por versão obsoleta vira conflito; oportunidade inexistente vira ausente. Falha no evento deve reverter alteração. Conclusão de atividade deve evitar eventos de sucesso duplicados por repetição da mesma conclusão.

Criação pode receber UUID opcional reutilizável em retry. A RPC aceita repetição como a mesma criação somente quando o mesmo autor envia o mesmo payload normalizado persistido (`jsonb`); reutilização com outro autor/payload é conflito `23505` → HTTP 409. Locks de transação evitam corrida entre duas criações com o mesmo ID.

Erros públicos: `400` validação, `401` sessão, `403` acesso, `404` registro, `409` concorrência, `503` configuração/migração ausente. Erro de banco não classificado ou RPC sem confirmação gera `500`; exceção inesperada no handler gera `503` recuperável, sem detalhes privados. A API não reduz falha em coleção vazia. Respostas privadas usam `no-store`.

## 5. Modelos comerciais e UI

Abertas: qualificação, proposta e negociação. Valor aberto soma seus centavos; previsão ponderada soma `amount_cents × probability / 100` dessas abertas, com arredondamento da soma em centavos. Valor ganho soma oportunidades `won`. O banco normaliza `won` para probabilidade 100 e `lost` para 0; ao sair de perda, limpa o motivo. Taxa de ganho usa quantidade ganha dividida pela quantidade ganha + perdida no recorte; sem encerradas, permanece ausente. Esses indicadores descrevem oportunidades, não receita contábil, pagamento ou matrícula.

Prioridades são regras visíveis: prazo de atividade anterior ao relógio e conclusão ausente; oportunidade aberta sem atividade pendente de tipo diferente de `note`; data prevista de fechamento passada em America/Sao_Paulo; inatividade usa a mais recente entre `deal.updated_at`, conclusão de atividade e criação de nota. Limite inicial de sete dias, selecionável em 7/14/30 dias. Dados faltantes permanecem ausentes. Se a consulta for limitada, o indicador identifica que usa o conjunto carregado. `truncated`/cobertura parcial da coleção de atividades desabilita filtro/alertas de ausência e inatividade; fila e atividades vencidas indicam o recorte. Paginação/agregação global pode ser evolução futura.

O workspace combina resumo, busca textual e filtros de pipeline/responsável/prioridade, funil/lista, atividades e detalhe com contato, edição e auditoria. A exportação CSV usa registros filtrados e o utilitário existente de neutralização de fórmulas. O controle de estágio acessível por teclado é suficiente; arrastar cartões só deve existir com persistência, retorno de erro e alternativa de teclado comprovados. Formulários controlados preservam dados após falha/conflito, e ações bloqueiam duplicação durante salvamento.

Atividade `email` registra manualmente uma ação; nenhum botão dessa entrega envia email/WhatsApp, faz chamada ou cria evento externo. A timeline de lead existente e a auditoria de oportunidade mantêm suas respectivas fontes, sem mesclar ações de negócio como evidências de entrega.

## 6. Verificação e rollout

Validar primeiro contratos e banco por comandos/testes locais; depois jornada UI. Cobrir RLS/401/403/MFA, autor da sessão, input/FK inválidos, `lost_reason`, centavos, probabilidade, atomicidade, versão obsoleta, coleção vazia e migração ausente. Testes de mutação dependem da guarda de ambiente isolado gravável; a migração no destino e sessão real seguem o pedido explícito de publicação de 13/10, com prova registrada para cada etapa.

Executar gates proporcionais da story, regressão de Leads, navegação por papel, teclado/Axe e larguras 375/768/1440. Registrar limites de leitor de tela/zoom/banco quando não executados. Build, lint ou fixture isolada não provam persistência remota nem produção pronta.

O rollout foi aditivo: migração antes do runtime compatível. A etapa de banco foi concluída em produção somente para `20261013120000`, com RLS/grants/helper/append-only aprovados no postflight e contagens iniciais zero; depois foi publicado o Worker `5ad3c4cb-5f14-4f47-9942-a405e2f5cb0d`. A ausência da migração em outro ambiente ainda exibe indisponibilidade clara. Rollback de apresentação preserva oportunidades, contatos e auditoria; não utiliza `DROP TABLE` para retirar interface.

Evidência da etapa de banco: `site_1.0/outputs/crm-operacao-2026-10-13/release/postflight-result.json`. Os identificadores de execução e a continuação do rollout ficam no [gate de release](../qa/gates/2026-10-13-crm-release.md).

`tests/crm-real-session.spec.ts` passou quatro jornadas no servidor de desenvolvimento e no bundle compilado via npm test (4/4, zero skips, 49,5 s), sem mocks de Auth/PostgREST/SSR: persistência CRUD, CAS 200/409, atividades/conclusão/reabertura, autoria/audit e Leads; aluno/instrutor negados no HTTP, RLS e RPC; MFA AAL1 bloqueado e TOTP/AAL2 aceito. Em produção, o smoke e uma sessão administrativa real confirmaram cinco visões, contatos existentes e formulário de oportunidade; cancelamento preservou a carteira vazia, sem dados empresariais de teste.

Contrato HTTP completo em [OpenAPI](../api/openapi.yaml). Procedimento de configuração, implantação aditiva, verificações e reversão em [operação CRM](../operations/crm-operacao-comercial.md). Execução e identificadores de publicação pertencem ao [gate de release](../qa/gates/2026-10-13-crm-release.md); documentação de procedimento não comprova migração remota.

## 7. Backlog futuro

Estas capacidades precisam de stories e decisões próprias:

| Prioridade proposta | Evolução | Dependências e prova necessária |
|---|---|---|
| Próxima | Paginação, agregações globais e visões salvas | Volumes reais, recortes claros, índices medidos e testes de totals/filtros. |
| Próxima | Empresas e múltiplos contatos por oportunidade | Modelo de associação, reconciliação/deduplicação, regras de exclusão e migração revisada. |
| Próxima | Pipeline configurável e regras por estágio | Processo comercial aprovado; validação/transição/histórico e versionamento da configuração. |
| Próxima | Metas, razões de perda e análise de conversão | Período/coorte definidos; histórico suficiente e distinção entre negócio, matrícula e pagamento. |
| Depois | Evitar revisão de oportunidade sem diferença semântica | Hoje um PATCH válido com valores iguais incrementa a versão e registra `deal_updated`; definir idempotência de edição sem enfraquecer CAS/auditoria. |
| Depois | Propostas, produtos/itens e aceite | Preços/capacidade/turmas reais, revisão documental e autorização específica para enviar. |
| Depois | Email/calendário/WhatsApp e cadências | Provedor, consentimento, opt-out, credenciais, idempotência, entrega comprovada e autorização de envio. |
| Depois | RBAC comercial por equipe/território | Papéis aprovados, privacidade, matriz de acesso e testes de isolamento. |
| Depois | Assistência de IA para resumo e próxima ação | Proveniência, confidencialidade, evidência e abstensão; revisão humana antes de contato externo. |

Esta entrega fornece uma fundação operacional verificável. Plataforma de automação, billing, atendimento, CPQ, IA preditiva e marketplace de integrações não são declarados implementados.
