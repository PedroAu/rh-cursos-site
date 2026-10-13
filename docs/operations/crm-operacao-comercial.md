# CRM — configuração e implantação

**Data:** 13/10/2026. **Estado:** migração exclusiva e frontend publicados; postflight, npm test real 4/4 e smoke/sessão administrativa no domínio aprovados. Acesso: [www.rhcursos.com.br/admin/crm/](https://www.rhcursos.com.br/admin/crm/). Escopo e critérios: [CRM-01](../stories/2026-10-13-crm-operacao-comercial.md). Contratos: [arquitetura](../architecture/crm-operacao-comercial.md) e [OpenAPI](../api/openapi.yaml).

O usuário autorizou migração CRM, verificação com sessão real e publicação em 13/10/2026. O trabalho ocorre no candidato `.worktrees/crm-operacao-release`, baseado em `origin/main` (`4e5ca319a9d1ecc552c879090542316e4b621812`), sem promover outros trabalhos locais. Essa autorização está registrada; execução e resultados devem ser acrescentados quando comprovados.

A versão publicada deriva de `/Users/pedroaugusto/Documents/RH Cursos/site_1.0/.worktrees/crm-operacao-release`, runtime `33d64fb`, Worker `5ad3c4cb-5f14-4f47-9942-a405e2f5cb0d` com 100% do tráfego. Essa worktree e seu runtime são a autoridade; não publicar a árvore original com trabalhos paralelos. O [gate de release](../qa/gates/2026-10-13-crm-release.md) identifica artefato, destino, rollback e resultados. A [PR 58](https://github.com/PedroAu/rh-cursos-site/pull/58) permanece aberta/CI em curso; publicação via CLI não representa merge.

## Pré-requisitos

- Ambiente Supabase/URL e credenciais públicos de sessão SSR configurados conforme o projeto; CRM usa JWT da sessão, sem service role para leituras/mutações.
- Administrador possui `app_metadata.role = admin` e `public.profiles.role = admin`, com `profiles.id = auth.users.id`. A API confere ambos; o helper de RLS/RPC consulta metadata Auth e perfil frescos no banco.
- A API usa o guard canônico de garantia MFA. Conta com fator verificado precisa de sessão AAL2; uma falha na consulta de garantia não libera acesso. O helper CRM protege também chamadas diretas: permite AAL2 ou AAL1 sem fator verificado; AAL ausente/desconhecido não libera acesso.
- Schema anterior, `public.lead`, `public.profiles`, `public.is_admin()` e sessão SSR existentes. Revisar a migração completa antes de aplicar.
- Ambiente de QA gravável isolado aprovado pela guarda existente. Nunca usar CRUD de teste contra produção.

## Migração aditiva e permissões

Arquivo: `supabase/migrations/20261013120000_crm_operacao_comercial.sql`.

A migração acrescenta `crm_deals`, `crm_activities`, `crm_deal_events`, índices, RLS e cinco RPCs. Não altera schema/enums de leads e não converte automaticamente contatos antigos em oportunidades. FKs usam `ON DELETE RESTRICT`: contato/perfil/oportunidade relacionado não pode ser apagado em cascata. Arquivamento de lead existente deve seguir seu contrato atual; criação de oportunidade rejeita lead arquivado.

Todos os privilégios nas três tabelas CRM são revogados de `public`, `anon`, `authenticated` e `service_role`; somente SELECT é devolvido a `authenticated`, sujeito a `public.crm_has_admin_access()`. `service_role` não possui SELECT nem execução das funções CRM. Clientes `authenticated` executam as cinco RPCs públicas CRM e o helper booleano de acesso; as RPCs validam esse helper antes de operar. Funções internas de validação/imutabilidade não são concedidas aos clientes. `crm_deal_events` bloqueia UPDATE/DELETE por trigger. `request_payload` serve à comparação de retry e não é retornado pelo BFF.

Migração final SHA-256: `9cfd2a1b587ac2cdf15a313cc0b21c6210c2644ccf80179ec7026f413515764b`. O ensaio em `crm_qa_20261013_mfa` passou 81 asserções e concorrência real; esse resultado não é uma aplicação no banco remoto.

**Etapa de produção concluída:** aplicada somente migração `20261013120000` via script auditado. `site_1.0/outputs/crm-operacao-2026-10-13/release/postflight-result.json` confirma todos os flags: migração registrada, RLS/policies de garantia nas três tabelas, seis definers com search_path seguro, execução authenticated sem anon/service_role, nenhuma concessão de escrita direta e trigger append-only. As três contagens eram zero no postflight. O schema existe em produção; esse resultado não comprova frontend publicado nem operação comercial autenticada.

## Ordem de implantação

1. Identificar candidato/commit e ambiente alvo; preservar backup e procedimento de rollback existentes. Confirmar com `supabase migration list` a cadeia de migrações e revisar todas as pendências, inclusive as anteriores a CRM. Não aplicar cegamente migrações de outros trabalhos no checkout.
2. Ensaiar migração e suíte `supabase/tests/database/crm-operacao-comercial.test.sql` no ambiente isolado; revisar testes de RLS, atomicidade, autoria, concorrência e retries. A suíte de banco usa transação/rollback e fixtures isoladas.
3. Executar unidades CRM, gates locais, contrato OpenAPI e build do candidato; testar `/admin/leads` e `/admin/crm` com sessão admin e papéis sem acesso. Registrar evidência de estados indisponível/vazio/conflito e cobertura parcial.
4. Usando a autorização de 13/10 e o destino conferido, aplicar somente `20261013120000_crm_operacao_comercial.sql`, após confirmar que os pré-requisitos existem. Não incluir migrações pendentes de outros trabalhos. O arquivo CRM deve ser aplicado uma única vez pelo controle de migrações; não foi escrito como comando idempotente de criação manual.
5. Verificar grants/RLS/RPC e leitura autenticada no ambiente alvo. Publicar o runtime compatível depois do banco. A ausência da migração no ambiente causa 503 com mensagem de configuração pendente.
6. Fazer smoke de leitura das rotas com admin e confirmar negação de outros papéis; registrar ambiente e resultado. Escrita remota exige autorização própria e dados de operação definidos, sem fixtures promovidas automaticamente.

As etapas de migração/publicação foram concluídas no destino desta versão; não reaplicar a migração. `npm test -- tests/crm-real-session.spec.ts --project=functional` passou TypeScript/build e quatro jornadas reais, zero skips, em 49,5 s. `npm run verify:workers` passou: home 200 com headers, admin sem sessão 307 e apex 308 para o canônico; CRM sem sessão 307 e APIs 401/no-store.

A sessão administrativa real em produção carregou as cinco visões, zero oportunidades e contatos existentes. Nova oportunidade apresentou 1001 opções (placeholder + 1000 leads) e foi cancelada sem mutação de negócio. Gravações/MFA foram exercitados no ambiente isolado. Captura: `site_1.0/outputs/crm-operacao-2026-10-13/release/crm-producao.jpg`.

Aplicar a migração por ferramenta normal não exige editar `status_crm` ou a timeline de lead. Não conceder escrita direta nem service role para contornar erro de configuração.

## Operação pela API/CLI

O helper `scripts/crm.mjs` opera os mesmos endpoints HTTP. `CRM_BASE_URL` define o destino (padrão `http://127.0.0.1:3000`); `CRM_SESSION_COOKIE` contém o header Cookie da sessão SSR administrativa. HTTPS é obrigatório para host externo. Manter a sessão em variável de ambiente local sem registrá-la em histórico, logs ou argumentos compartilhados.

```sh
node scripts/crm.mjs --help
node scripts/crm.mjs list --offset 0 --limit 100
node scripts/crm.mjs history --id UUID_DA_OPORTUNIDADE
node scripts/crm.mjs create-deal --input oportunidade.json
node scripts/crm.mjs update-deal --id UUID_DA_OPORTUNIDADE --input alteracao.json
node scripts/crm.mjs create-activity --input atividade.json
node scripts/crm.mjs complete-activity --id UUID_DA_ATIVIDADE
node scripts/crm.mjs reopen-activity --id UUID_DA_ATIVIDADE
```

Os UUIDs acima são marcadores a substituir por registros autorizados. O CLI mostra a resposta privada da API no terminal; usá-lo em contexto privado. Ajuda não exige sessão e os comandos de mutação não devem ser executados contra produção como teste.

Leitura: `GET /api/admin/crm?offset=0&limit=100` e `GET /api/admin/crm/deals/{dealId}?offset=0&limit=100`. Mutações requerem `Origin` igual à origem da URL, `Content-Type: application/json` e corpo até 16384 bytes. A API recusa `Sec-Fetch-Site` cross-site/same-site. Payloads e respostas seguem os schemas OpenAPI.

Para criar, fornecer UUID estável em `id` permite retry da mesma criação pelo mesmo autor/payload normalizado. Para editar, enviar `version` atual junto às alterações; 409 exige releitura e reconciliação humana. Não reenviar automaticamente a edição com nova versão para ignorar o conflito. Para concluir/reabrir, usar `{ completed: true/false }`; repetir o estado atual não duplica evento.

Atividades `email`, `call` e `meeting` são registros manuais: não enviam mensagens, não fazem chamada nem sincronizam calendário. Ganho comercial não representa pagamento ou matrícula.

## Falhas e reversão

| Resposta | Interpretação e ação |
|---|---|
| 400 | Corrigir ID/payload/paginação, contato/responsável ou motivo de perda; preservar o formulário. |
| 401 | Renovar login administrativo válido. |
| 403 | Conferir metadata/perfil admin e origem; não ampliar grants para liberar acesso. |
| 404 | Oportunidade/atividade não existe; reler registros. |
| 409 | Versão obsoleta ou UUID de criação reutilizado com autor/payload diferente; reconciliar sem sobrescrever. |
| 500 | Erro de banco não classificado ou RPC sem confirmação; não afirmar sucesso nem descartar dados digitados. |
| 503 | Conferir configuração SSR, migração/RPC, lockdown e disponibilidade; também cobre exceção inesperada do handler, sem lista vazia de exemplo. |

Rollback de apresentação/Worker deve usar o artefato estável do projeto; as tabelas aditivas podem permanecer. Não executar `DROP TABLE`, apagar contatos ou remover auditoria para retirar o novo workspace. Se houver incidente de acesso/integridade, restringir a superfície e revisar o candidato antes de publicar novamente.

## Limites conhecidos

A carteira usa páginas de até 200 oportunidades. Cada resposta inclui até 1000 atividades das oportunidades daquela página e até 200 responsáveis. Contagens, `pagination.has_more` e `truncated` são explícitos. A interface pode carregar próximas páginas; indicadores/filtros descrevem o conjunto carregado. Coleção parcial de atividades impede afirmar ausência global de próxima atividade/inatividade. Histórico auditado é paginado e a UI identifica eventos adicionais quando houver.

Filtros salvos, campanhas, calendário, propostas/aceite, múltiplos contatos/empresas, automações e IA exigem histórias e integrações próprias. Nenhum resultado de teste local declara disponibilidade operacional remota ou paridade completa com os produtos de referência.
