# Release de produção — 28/10/2026

## Resultado

**Release técnica publicada e validada.** O conteúdo do PR [#61](https://github.com/PedroAu/rh-cursos-site/pull/61) e o incremento de categorias do blog do PR [#63](https://github.com/PedroAu/rh-cursos-site/pull/63) foram mesclados em `main`. A migration pendente foi aplicada no Supabase de produção, as três Edge Functions foram atualizadas e o frontend foi publicado no Cloudflare Workers. Nenhuma cobrança nem mensagem real foi solicitada: a homologação usou apenas requisições negativas sem dados válidos.

## Identidade imutável

| Item | Evidência |
| --- | --- |
| Commit técnico inicial | `8b8d00580afb6d70e483065bcfcde2725297ab42` |
| Commit de produção atual | `8d7e8662f7726fd083beded29e1954a8daa50b37` |
| PRs de release | [#61](https://github.com/PedroAu/rh-cursos-site/pull/61) e [#63](https://github.com/PedroAu/rh-cursos-site/pull/63), `MERGED` |
| CI do incremento atual | [run 40716184473](https://github.com/PedroAu/rh-cursos-site/actions/runs/40716184473), `success` |
| Automação/revisão do incremento | [run 40716184773](https://github.com/PedroAu/rh-cursos-site/actions/runs/40716184773), `success` |
| CI production-safe após merge | [run 40717565880](https://github.com/PedroAu/rh-cursos-site/actions/runs/40717565880), `success` |
| Pipeline de produção autorizada atual | [run 40718240553](https://github.com/PedroAu/rh-cursos-site/actions/runs/40718240553), `success` |

Os links do GitHub exigem uma sessão autenticada com acesso ao repositório privado. Os IDs e o commit acima preservam a identidade auditável mesmo quando o leitor não possui essa permissão.

## Sequência efetivamente executada

1. CI integral do PR, incluindo migration no Supabase isolado, deploy das Edge Functions de teste, build e E2E;
2. merge em `main` somente após todos os checks obrigatórios ficarem verdes;
3. CI production-safe somente leitura sobre o commit de merge;
4. pipeline manual autorizada com novo gate production-safe;
5. migration remota de produção;
6. deploy de `leads`, `enrollments` e `admin-resources`;
7. build e deploy do frontend;
8. smoke pós-publicação no domínio canônico e no apex;
9. auditoria independente do estado remoto e dos endpoints fail-closed.

## Estado remoto verificado

### Banco e Edge Functions

- migrations locais e remotas sincronizadas até `20261027130000`;
- `admin-resources`: `ACTIVE`, versão 115;
- `leads`: `ACTIVE`, versão 92;
- `enrollments`: `ACTIVE`, versão 94.

### Cloudflare Workers

- versão ativa: `1c09218e-7c38-43f9-8302-a2a9de5bd629`, com 100% do tráfego;
- deployment: `f74fc81e-3373-49f1-9e1e-b8e21ba5917a`;
- versão anterior para rollback visual: `e797f318-8d80-45a1-83db-801be1360b95`;
- verificador pós-deploy: homepage 200 com headers de segurança, cache incremental reutilizado, `/admin` protegido com 307 e apex redirecionando com 308.

O incremento atual faz o filtro público do blog derivar categorias somente de posts publicados, preserva categorias editoriais novas sem reclassificá-las silenciosamente e mantém compatibilidade com o parâmetro legado `category=Compliance`.

### Secrets

A presença foi conferida sem copiar valores para o repositório.

- Worker: `ASAAS_API_KEY`, `ASAAS_WEBHOOK_TOKEN`, `AUTH_SESSION_SECRET`, `EMAIL_UNSUBSCRIBE_SECRET`, `IMAP_EVENTS_WEBHOOK_SECRET`, `SES_EVENTS_WEBHOOK_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`;
- Supabase: secrets internos da plataforma e os nomes operacionais exigidos por auth, origem, service role e Telegram;
- GitHub: secrets de Supabase, Cloudflare, autenticação e URL pública exigidos pelo pipeline;
- ambiente E2E: senha do banco isolado rotacionada e armazenada como `E2E_SUPABASE_DB_PASSWORD`, restrita ao step de migration.

### Integrações de envio

No [run 40718240553](https://github.com/PedroAu/rh-cursos-site/actions/runs/40718240553), os jobs `AWS — IMAP Collector`, `AWS — Sales Reactivation` e `AWS — SAM/CloudFormation Templates` concluíram com `success`. O estado remoto também manteve `TELEGRAM_BOT_TOKEN` e `TELEGRAM_CHAT_ID` entre os secrets do Supabase. Isso prova configuração, build, testes e load smoke dos componentes; não prova entrega, recebimento ou leitura de uma mensagem real.

## Smoke seguro pós-publicação

| Superfície | Resultado | Limite da prova |
| --- | ---: | --- |
| `GET https://www.rhcursos.com.br/` | 200 | frontend público acessível |
| `GET https://www.rhcursos.com.br/blog` | 200 | blog publicado após a migration de curadoria |
| `GET https://rhcursos.com.br/` | 308 | canonicalização para `www` |
| `POST /api/functions/leads` com `{}` | 400 | requisição sem dados rejeitada pela validação fail-closed |
| `POST /api/enrollments` com `{}` | 400 | requisição sem dados rejeitada pela validação fail-closed |
| `POST /api/payments/asaas/checkout` com `{}` | 400 | requisição sem dados rejeitada pelo endpoint de pagamento |
| `POST /api/webhooks/asaas` com `{}` e sem token | 401 | autenticação fail-closed do webhook |

## Percentuais separados

| Dimensão | Percentual | Fórmula e interpretação |
| --- | ---: | --- |
| Implementação do release publicado | **100%** | todos os gates obrigatórios do commit de produção passaram |
| Prontidão técnica de produção | **100%** | 8 de 8 gates: CI, migration, Functions, frontend, secrets, smoke público, pagamento fail-closed e jobs técnicos de envio citados acima |
| Disposição formal das histórias | **100%** | 176 de 176 histórias possuem disposição local |
| Histórias `Done`/`Approved` | **85,8%** | 151 / 176; as outras 25 são 4 decisões diferidas e 21 review gates humanos |
| Homologação comercial real | **0%** | 0 / 2: não houve cobrança real nem envio real parametrizado |

O site está **100% implementado e publicado para o escopo técnico deste release**. O projeto completo permanece em **85,8% de conclusão formal** até as decisões e aprovações descritas em [`project-completion-gap-audit-2026-10-27.md`](project-completion-gap-audit-2026-10-27.md). Os 0% comerciais não reduzem a prontidão técnica, mas impedem afirmar homologação real de pagamento e entrega de mensagens.

O pacote único de autorização necessário para avançar das lacunas formais até 100% está em [`project-100-percent-decision-gate-2026-10-28.md`](project-100-percent-decision-gate-2026-10-28.md).

## Rollback

Em regressão exclusivamente visual/runtime, promover a versão anterior `e797f318-8d80-45a1-83db-801be1360b95` pelo fluxo oficial e repetir os smokes. A migration `20261027130000` não deve ser revertida junto com o frontend; correção de banco deve ser forward-only.
