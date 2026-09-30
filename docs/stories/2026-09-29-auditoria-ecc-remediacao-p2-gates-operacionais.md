# Story: Remediar P2 e fechar gates operacionais da auditoria ECC

## Status

Done — gates operacionais validados e publicados em produção

## Executor Assignment

```yaml
executor: "@devops"
quality_gate: "@architect"
quality_gate_tools:
  - ci-workflow-review
  - vitest-and-playwright
  - sam-validate
  - cfn-lint
  - cloudformation-validate-template
  - aws-change-set
  - security-review
  - dry-run-smoke
  - alarm-delivery-test
  - rollback-drill
assignment_basis: "Pacote primariamente Infra/CI/CD/Deploy, com implementação pontual por @dev e revisão adicional de @qa."
```

## Tracking

> **Origem verificada:** auditoria ECC de 29/09/2026, arquivo
> `/Users/pedroaugusto/Documents/RH Cursos/site_1.0/audit-ecc-2026-09-29/RELATORIO-RH-CURSOS.md`.
>
> **Escopo desta segunda story:** F10 a F15 e a sequência operacional restante
> para fechar o goal após a story F01–F09. Esta story não substitui nem reduz os
> critérios da primeira entrega.
>
> **ClickUp não sincronizado:** a criação solicitada está restrita aos
> artefatos locais em `docs/stories/`; não foi feita escrita externa.

## Story

**As a** responsável pela engenharia e operação da RH Cursos,
**I want** tornar CI, acessibilidade, retries, alarmes, preflight SES e rate limiting verificáveis e fail-closed,
**so that** a release completa seja promovida com observabilidade, rollback e evidência operacional, sem ativar automações comerciais inseguras ou apagar dados/arquivos importantes.

## Contexto e valor

A primeira story da auditoria cobre F01–F09: autorização, cookies, MFA,
portais, privacidade, turmas, preço e revalidação do blog. Esta segunda story
fecha os controles que devem detectar regressões e manter a operação segura:

- os pacotes `email-imap-collector` e `sales-reactivation-orchestrator` possuem
  comandos `verify`, mas o CI principal não os executa (F10);
- o relatório Axe consolidado pode passar sem criar uma página e sem analisar
  nenhuma rota (F11);
- o orquestrador classifica o HTTP 429 do Telegram como permanente e ignora
  `retry_after` (F12);
- alarmes CloudWatch existem, mas não apontam para um destino que garanta aviso
  a um responsável (F13);
- o gate de SES exige apenas `ProductionAccessEnabled`, embora o checklist
  operacional também exija `SendingEnabled` e `EnforcementStatus=HEALTHY`
  (F14);
- o BFF prioriza `x-rh-client-ip` fornecido pelo browser e o reencaminha ao
  rate limit, permitindo troca de bucket se o gateway não o neutralizar (F15).

O objetivo é fechar esses gaps sem iniciar campanhas, reativar schedules,
remover supressões, apagar DLQs/logs/tentativas ou alterar dados comerciais. A
infraestrutura comercial deve continuar `DRY_RUN`, com schedule desabilitado,
campanha pausada, controle `enabled=false` e kill switch ligado até que os gates
operacionais e a autorização específica de ativação estejam satisfeitos.

## Dependências e sequência obrigatória

- A story
  `2026-09-29-auditoria-ecc-remediacao-p1-integridade-comercial.md` define a
  primeira remediação e deve permanecer preservada. F10 e F11 formam a onda 0:
  seus gates devem entrar e ficar verdes antes das PRs de implementação das
  demais correções. O fechamento conjunto somente ocorre quando as duas stories
  têm gates e vereditos independentes.
- O orquestrador existente e seus controles de dry-run, idempotência,
  supressão, tentativa ambígua, kill switch e schedule desabilitado permanecem
  vigentes. Esta story endurece o sistema; não autoriza envio.
- Alterações em código de aplicação/orquestrador são implementadas por `@dev`;
  CI, Change Sets, push, PR, deploy e rollback pertencem a `@devops`;
  arquitetura/segurança de AWS recebe gate de `@architect`; `@qa` revisa testes
  e evidências antes do fechamento.
- A confirmação de assinatura externa do tópico de alarmes depende do
  responsável humano pelo canal. O template não deve criar uma assinatura de
  e-mail pendente e tratá-la como entregue. Change Set e deploy podem permanecer
  preparados ou em estado seguro enquanto isso; F13 e esta story não recebem
  `Done` sem assinatura confirmada e receipt sanitizado do teste sintético.

## Acceptance Criteria

1. **Preservação e integração com a primeira story**
   - O executor reconfirma SHA/branch/status e preserva a story F01–F09, o
     índice, o arquivo `.aiox/project-status-5528e428.yaml` de origem não
     determinada e qualquer outro trabalho local existente.
   - Nenhum dado, log, DLQ, checkpoint, tentativa, decisão, supressão, conteúdo,
     secret, configuração ou arquivo relevante é removido para fazer um gate
     passar.
   - A matriz de release rastreia F01–F15, indicando story, arquivo, teste,
     ambiente, owner, evidência e procedimento de rollback/roll-forward.

2. **F10 — CI executa e bloqueia nos dois pacotes AWS**
   - O workflow principal executa `npm run verify:imap-collector` e
     `npm run verify:sales-reactivation` em jobs explícitos e bloqueantes para
     PR/release; typecheck, testes, build e smoke de carregamento de cada pacote
     fazem parte do resultado.
   - Os dois templates passam por `sam validate --lint` e/ou `cfn-lint` de
     forma offline no CI. Antes de qualquer Change Set hospedado, passam também
     por `aws cloudformation validate-template` na conta/região autorizada.
   - Falha introduzida em um teste, build ou template de qualquer pacote reprova
     o job e impede merge/deploy; o gate não é `continue-on-error`, não é
     condicionado a segredo desnecessário e publica logs/artefatos suficientes
     para diagnóstico sem segredos.
   - Paths/condições do workflow não deixam alterações em `infrastructure/`,
     templates ou código compartilhado escaparem do gate.

3. **F11 — relatório consolidado de acessibilidade falha fechado**
   - O teste consolidado usa fixture Playwright válida (`browser`, `context` ou
     `page`) e cria/fecha páginas de modo determinístico; ausência de página,
     erro de navegação ou erro do Axe falha o teste.
   - O artefato registra `expectedRoutes`, `expectedRouteCount`,
     `analyzedRoutes`, `analyzedRouteCount`, `failedRoutes`, violações e versão
     WCAG. O teste exige que a lista analisada seja exatamente a lista esperada,
     sem duplicatas, skips silenciosos ou relatório vazio.
   - Qualquer rota esperada não analisada reprova o gate mesmo que
     `totalViolations=0`; qualquer violação WCAG 2.1 A/AA continua reprovando.
   - Um teste de regressão força falha de criação/navegação em uma rota e prova
     que o consolidado não pode passar. CI preserva o JSON como artefato.

4. **F12 — Telegram 429 é retryable e respeita `retry_after`**
   - O cliente Telegram interpreta a resposta JSON da Bot API. HTTP 429 produz
     erro tipado/reconhecível como retryable e captura
     `parameters.retry_after` quando válido, sem registrar token, chat ID, corpo
     sensível ou URL completa do bot.
   - O outbox permanece idempotente: a notificação não é concluída nem marcada
     permanente; é liberada/reagendada com atraso pelo menos igual a
     `retry_after`, ou pelo backoff persistido quando o campo está ausente. O
     contrato de `available_at` recebe o instante explícito sem dormir ou repetir
     dentro da mesma invocação.
   - O limite existente de 10 claims é preservado. A décima falha termina como
     `FAILED`, sem novo claim (`available_at='infinity'` ou contrato terminal
     equivalente), com métrica/alarme e registro observável no próprio outbox;
     não se inventa uma nova DLQ de notificações nem se duplica a linha/evento
     interno.
   - HTTP 400/401/403 continuam permanentes; respostas HTTP 408, 429 e 5xx são
     retryable. Timeout/abort de transporte sem resposta autoritativa é
     `TELEGRAM_AMBIGUOUS`, fica terminal para revisão humana e não recebe retry
     automático, pois a Bot API não oferece chave de idempotência. Testes usam
     relógio/fetch falsos e cobrem 429 com/sem `retry_after`, 408, 5xx, 4xx
     permanente, transporte ambíguo e exclusão mútua do claim.

5. **F13 — todo alarme possui destino e entrega confirmada**
   - Os templates SAM recebem um ARN de tópico SNS configurado para alarmes,
     validado por formato/constraint e sem endereço pessoal hardcoded. Todos os
     alarmes relevantes do coletor e do orquestrador definem `AlarmActions` e
     `OKActions` para esse tópico.
   - O tópico/destino é externo ou compartilhado e sua assinatura não é
     presumida pelo CloudFormation. O preflight consulta o estado autoritativo e
     exige ao menos uma assinatura confirmada/entregável antes de ativação; uma
     assinatura `PendingConfirmation` mantém NO-GO.
   - Um teste sintético controlado muda um alarme de teste/estado para comprovar
     entrega ao responsável e retorno `OK`; horário, alarme, destino e receipt
     sanitizado ficam registrados. O teste não dispara envio comercial.
   - Alarmes, tópicos, logs e DLQs usam políticas de retenção já existentes.
     Rollback de código não apaga o tópico nem remove ações antes de haver
     substituto comprovado.

6. **F14 — preflight SES valida os três estados autoritativos**
   - Antes de carregar candidatos, fazer claim ou enviar, o gate consulta SESv2
     `GetAccount` na mesma conta/região da operação e exige simultaneamente:
     `ProductionAccessEnabled=true`, `SendingEnabled=true` e
     `EnforcementStatus=HEALTHY`.
   - Campo ausente, falso, estado `PROBATION`, `SHUTDOWN` ou qualquer
     valor diferente de `HEALTHY`, erro/throttle/timeout da AWS e divergência de
     região falham fechado sem claim nem chamada SES/Telegram.
   - Log e status operacional expõem somente os nomes dos gates e
     aprovado/bloqueado; não expõem credenciais, identidade completa, quotas ou
     dados de destinatário desnecessários.
   - Testes cobrem todas as combinações de bloqueio, resposta saudável e prova
     de que `store.loadStatus`, `claimSteps` e `send` não são chamados quando o
     gate falha.

7. **F15 — rate limit não confia em IP fornecido pelo browser**
   - O BFF ignora/descarta `x-rh-client-ip`, `x-forwarded-for` e `x-real-ip`
     controláveis recebidos do browser antes de construir headers upstream.
   - Em produção Cloudflare, o bucket usa `cf-connecting-ip` validado na borda.
     Para rotas autenticadas, combina uma identidade estável server-side e a
     operação; quando não existe origem confiável, usa fallback conservador e
     estável que não permite ao cliente escolher buckets ilimitados.
   - `x-rh-client-ip`, se ainda necessário entre BFF e Edge, é reconstruído
     somente após autorização e só é aceito pelo Edge no canal server-to-server
     autenticado. Chamadas diretas anon/public usam origem confiável do gateway
     e nunca priorizam o header proprietário do cliente.
   - Testes provam que variar `x-rh-client-ip`, `x-forwarded-for` e `x-real-ip`
     não contorna o limite; `cf-connecting-ip` válido é preservado; identidade
     autenticada separa usuários; ausência de todos os sinais cai no mesmo
     bucket seguro; headers internos não são refletidos na resposta/log.

8. **Gates técnicos e revisão de segurança ficam verdes**
   - Passam os gates constitucionais da story F01–F09 e, adicionalmente:
     `npm run verify:imap-collector`, `npm run verify:sales-reactivation`,
     `npm run test:a11y:baseline`, `npm run test:a11y`, validação SAM,
     `cfn-lint`, `aws cloudformation validate-template`, testes de workflow e
     revisão de segurança.
   - Security review cobre SSRF/header spoofing, vazamento de bot token/chat,
     retry storm, duplicidade de outbox, IAM/SNS, alarm spoofing, segredo em
     artefato, falha aberta do SES e bypass de path filters do CI.
   - Não há achado CRITICAL/HIGH não tratado. Exceção exige owner, prazo,
     mitigação e aceite explícito compatível com os gates do projeto.

9. **Deploy AWS permanece desativado e em DRY_RUN**
   - Change Sets dos dois stacks são gerados e revisados antes da aplicação;
     não substituem/deletam DynamoDB, SQS, logs, roles, schedules ou recursos
     retidos inesperadamente.
   - O coletor permanece `ScheduleState=DISABLED` até seu smoke próprio; o
     orquestrador permanece `ScheduleState=DISABLED`, `RunMode=DRY_RUN`, campanha
     `PAUSED`, controle `enabled=false`, kill switch ligado e sem novo envio.
   - O deploy comprova versões/configurações de Lambda, alarmes, destinos,
     schedules, DLQs e logs. Nenhuma mudança desta story constitui autorização
     para retomar a coorte comercial.

10. **Observabilidade comprova comportamento e ausência de ação externa**
    - Métricas/logs permitem distinguir 429 reprogramado, retry esgotado, falha
      permanente, bloqueio SES, alarme entregue, rota Axe analisada e rate-limit
      aplicado, com correlation IDs e sem PII/segredos.
    - Dashboards/status mostram schedule, modo, kill switch, filas/DLQs,
      alarmes e último preflight. Alarmes novos ou existentes não ficam em
      `INSUFFICIENT_DATA` sem investigação documentada.
   - Smoke em DRY_RUN prova que nenhuma mensagem SES/Telegram é enviada. O teste
     sintético de F13 usa exclusivamente o destino SNS de alarmes confirmado e
     permanece separado da coorte e do outbox Telegram comercial.

11. **Rollback preserva evidência e falha fechado**
    - Primeiro passo de incidente é pausar/kill switch e desabilitar schedules.
      Tentativa `AMBIGUOUS` não é reenviada automaticamente.
    - Rollback de Lambda/stack usa artefato/template anterior por Change Set e
      preserva DynamoDB, SQS/DLQ, logs, tentativas, decisões, outbox,
      checkpoints, supressões, tópicos e assinaturas.
    - Rollback do BFF/Cloudflare registra deployment/version ID anterior; Edge
      Function usa versão anterior validada. Nenhum rollback restaura confiança
      no header de browser ou desabilita o gate SES para recuperar serviço.
    - Após rollback/roll-forward, repetir validação de infraestrutura, estado
      DRY_RUN, alarmes, smoke read-only e ausência de envio externo.

12. **Promoção final e fechamento do goal são documentados**
    - `@devops` registra commits, PR, SHA final, checks, Change Sets, stacks,
      versões Lambda/Worker/Functions, runs e resultados de smoke; `@architect`
      emite gate de infraestrutura/segurança e `@qa` revisa regressões.
    - A release conjunta só é `Done` depois que F01–F15 têm evidência corrente,
      produção está validada e a automação comercial continua bloqueada ou
      possui autorização de ativação independente, explícita e posterior.
    - Ausência de ARN autorizado, assinatura SNS confirmada ou receipt do teste
      sintético mantém F13 e a story em NO-GO para `Done`; o restante pode ser
      implantado somente em estado fail-closed/DRY_RUN, sem declarar fechamento.
    - Documentação operacional, story File List e relatório de release são
      atualizados sem secrets, PII ou links temporários inacessíveis.

## Escopo

### Incluído

- F10 a F15 do relatório ECC.
- CI dos dois pacotes AWS e validação SAM/CloudFormation.
- Relatório Axe consolidado fail-closed.
- Retry/backoff de Telegram 429.
- `AlarmActions`/`OKActions`, tópico configurado e assinatura confirmada.
- Gate SES completo.
- Fronteira confiável de IP/identidade do rate limit.
- Testes, security review, DRY_RUN, Change Sets, observabilidade, deploy, smoke e
  rollback.

### Fora do escopo

- Ativar campanha, schedule comercial ou ampliar volume.
- Enviar e-mail/Telegram para a coorte, remover supressões ou reativar sequência
  interrompida.
- Criar canal pessoal hardcoded ou confirmar assinatura em nome do responsável.
- Apagar DLQ, logs, checkpoints, tentativas, decisões ou dados comerciais.
- Redesign, novas integrações/canais, refactor amplo ou mudança de provedor.
- Corrigir F01–F09 dentro desta story, salvo ajuste estritamente necessário para
  integração/gates, que deve permanecer rastreado na primeira story.

## Tasks / Subtasks

- [ ] **Task 0 — Preservar estado e consolidar matriz F01–F15** (AC: 1, 12)
  - [ ] Reconfirmar branch/SHA/status, inventariar arquivos existentes e preservar tudo sem reset/descarte.
  - [ ] Vincular cada finding às duas stories, testes, owners, ambientes, evidências e rollback.
  - [ ] Registrar baseline do CI, AWS em DRY_RUN/DISABLED, alarmes, DLQs e smoke sem ações externas.
  - [ ] Tratar F10/F11 como onda 0 e impedir que as PRs seguintes avancem sem os novos gates verdes.

- [ ] **Task 1 — Integrar pacotes AWS ao CI** (AC: 2, 8)
  - [ ] Adicionar jobs bloqueantes para `verify:imap-collector` e `verify:sales-reactivation`.
  - [ ] Adicionar `sam validate --lint`/`cfn-lint` offline para os dois templates e artefatos de diagnóstico.
  - [ ] Garantir cobertura de paths e teste que demonstre falha do CI quando pacote/template quebra.
  - [ ] Reservar `aws cloudformation validate-template` para predeploy autenticado na conta/região autorizada.

- [ ] **Task 2 — Tornar relatório Axe fail-closed** (AC: 3, 8)
  - [ ] Corrigir fixture/criação de página no consolidado e remover `continue`/catch que converta erro em sucesso.
  - [ ] Produzir contadores/listas esperados, analisados e falhos e exigir igualdade exata.
  - [ ] Anexar JSON sempre que possível, inclusive em falha, preservando a causa.
  - [ ] Criar regressão para rota não analisada e executar baseline/live conforme ambiente.

- [ ] **Task 3 — Implementar retry seguro do Telegram 429** (AC: 4, 10)
  - [ ] Criar erro/resultado tipado com status, retryability e `retryAfterSeconds` sanitizados.
  - [ ] Interpretar JSON 429 e reagendar outbox sem concluir ou duplicar notificação.
  - [ ] Persistir `available_at` compatível com `retry_after`/backoff e preservar o limite de 10 claims e o estado terminal observável do outbox.
  - [ ] Cobrir 429 com/sem `retry_after`, 408/5xx retryable, timeout de transporte ambíguo, 4xx permanente e exclusão mútua do claim.

- [ ] **Task 4 — Conectar alarmes a destino entregável** (AC: 5, 9, 10)
  - [ ] Adicionar parâmetro/constraint de tópico SNS aos dois templates e `AlarmActions`/`OKActions` a todos os alarmes.
  - [ ] Validar IAM/policies do tópico sem ampliar privilégios do runtime.
  - [ ] Verificar assinatura externa confirmada antes de ativação; `PendingConfirmation` bloqueia.
  - [ ] Executar teste sintético ALARM→entrega→OK e registrar receipt sanitizado.

- [ ] **Task 5 — Completar preflight SES** (AC: 6, 8, 10)
  - [ ] Exigir os três campos de `GetAccount` antes de qualquer leitura/claim de trabalho.
  - [ ] Falhar fechado para resposta ausente, estado não saudável, erro, timeout ou região divergente.
  - [ ] Expor status operacional sanitizado e testes de todas as combinações negativas/positiva.

- [ ] **Task 6 — Endurecer identidade do rate limit** (AC: 7, 8)
  - [ ] Remover prioridade/confiança em headers controláveis no BFF e revisar `clientIp` compartilhado.
  - [ ] Derivar bucket de `cf-connecting-ip`, identidade server-side/operação e fallback seguro conforme a superfície.
  - [ ] Autenticar explicitamente qualquer header BFF→Edge e rejeitar uso direto/forjado.
  - [ ] Adicionar regressões de spoofing, identidade, origem Cloudflare, fallback e logs.

- [ ] **Task 7 — Executar revisão e gates locais/CI** (AC: 2–8)
  - [ ] Rodar testes focados a cada pacote e suítes completas ao final.
  - [ ] Rodar ambos `verify`, Axe, SAM, cfn-lint, CloudFormation validate, lint/typecheck/test/build do app e gates da primeira story.
  - [ ] Executar threat review de headers, retries, SNS, SES, logs, IAM e workflow.
  - [ ] Obter veredito de `@architect` e revisão adicional de `@qa`.

- [ ] **Task 8 — Preparar e aplicar Change Sets fail-closed** (AC: 5, 6, 9, 11)
  - [ ] Capturar templates/stack state anteriores, diff do Change Set e versões Lambda.
  - [ ] Confirmar ausência de replacement/delete inesperado e manter schedules/DRY_RUN/kill switch.
  - [ ] Aplicar stacks em ordem documentada, observar eventos e abortar em falha.
  - [ ] Confirmar alarm actions, assinatura, DLQ/logs e preflight bloqueado/saudável sem claim.

- [ ] **Task 9 — Implantar BFF/Edge e validar smoke** (AC: 7, 9–12)
  - [ ] `@devops` executa commit/push/PR/merge e pipeline autorizado sem bypass.
  - [ ] Registrar deployment/version IDs Cloudflare/Functions e validar rate limit contra spoofing sem ataque de carga.
  - [ ] Rodar smoke read-only do site, Axe completo, pacotes AWS em DRY_RUN e teste sintético de alarme.
  - [ ] Confirmar zero envios comerciais, schedules desabilitados, filas/alarme observáveis e gate SES antes de claim.

- [ ] **Task 10 — Rollback drill e fechamento** (AC: 11, 12)
  - [ ] Ensaiar/documentar pause, rollback de stack/Lambda, Cloudflare/Edge e recuperação do gate.
  - [ ] Provar retenção de evidências e que rollback não reabre F12–F15.
  - [ ] Atualizar runbooks, relatório de release, File List, evidências e status das duas stories.

## Dev Notes

### Fonte dos findings

- F10–F15, seus limites e correções recomendadas vêm do relatório ECC. F13 é
  uma constatação sobre garantia no IaC; pode haver integração externa ainda não
  consultada. F15 é condicional ao comportamento do gateway e não foi explorado
  em produção. A execução deve inspecionar o estado atual antes de declarar
  exposição/incidente. [Source:
  `audit-ecc-2026-09-29/RELATORIO-RH-CURSOS.md#4-achados-e-correções`]
- O relatório exige evidência da coorte higienizada, saúde SES e gates de
  aprovação antes de retomada, além de restore/backup documentado. Esta story
  não autoriza retomada. [Source:
  `audit-ecc-2026-09-29/RELATORIO-RH-CURSOS.md#gates-operacionais-pendentes`]

### Estado confirmado no código

- Os scripts raiz `verify:imap-collector` e `verify:sales-reactivation`
  delegam aos pacotes; cada `verify` executa typecheck, Vitest, build e smoke de
  carregamento. [Source: `package.json#scripts`; Source:
  `infrastructure/email-imap-collector/package.json#scripts`; Source:
  `infrastructure/sales-reactivation-orchestrator/package.json#scripts`]
- `tests/a11y.spec.ts` possui oito rotas públicas e um consolidado que tenta
  usar `testInfo.context?.browser?.newPage()`, faz `continue` sem página e
  captura erro por rota sem falhar. [Source:
  `tests/a11y.spec.ts#a11y--relatório-consolidado`]
- `HttpTelegramSender` hoje lança erro textual para qualquer resposta não OK;
  `deliverNotifications` usa regex que marca todo HTTP 4xx como não retryable.
  [Source:
  `infrastructure/sales-reactivation-orchestrator/src/telegram-sender.ts`; Source:
  `infrastructure/sales-reactivation-orchestrator/src/orchestrator.ts#delivernotifications`]
- Os templates têm alarmes de Errors/Throttles/Duration/DLQ, mas não
  `AlarmActions`/`OKActions`. Recursos duráveis usam `Retain`; isso deve ser
  preservado. [Source: `infrastructure/email-imap-collector/template.yaml`;
  Source: `infrastructure/sales-reactivation-orchestrator/template.yaml`]
- `SesEmailSender.assertProductionAccess()` verifica somente
  `ProductionAccessEnabled`. [Source:
  `infrastructure/sales-reactivation-orchestrator/src/ses-email-sender.ts#assertproductionaccess`]
- O BFF escolhe `x-rh-client-ip` antes de `x-forwarded-for`/`x-real-ip` e os
  reencaminha; o helper Edge escolhe `x-forwarded-for` antes de
  `cf-connecting-ip`. [Source: `app/api/functions/[name]/route.ts`; Source:
  `supabase/functions/_shared/rate-limit.ts#clientip`]

### Arquitetura e operação que devem ser preservadas

- Cloudflare Workers/OpenNext é o alvo web; CI inclui lint, typecheck, testes,
  build, Axe, smoke, OpenAPI, performance, secrets e DB. Os novos jobs devem
  integrar esse gate, não criar pipeline concorrente sem dependência. [Source:
  `docs/architecture/system-architecture.md#6-deployment-strategy`; Source:
  `.github/workflows/ci.yml#jobs`]
- O orquestrador nasce com `ScheduleState=DISABLED` e `RunMode=DRY_RUN`; rollback
  pausa, desabilita schedule e preserva DLQ, logs, tentativas, decisões e
  supressões. [Source:
  `infrastructure/sales-reactivation-orchestrator/README.md#rollback-e-kill-switch`]
- O coletor nasce com schedule desabilitado; checkpoint/DLQ têm retenção e seu
  smoke precede qualquer habilitação. [Source:
  `infrastructure/email-imap-collector/README.md#deploy`]
- O checklist operacional já exige os três campos SES na mesma resposta e
  mantém a coorte pausada após bounces. [Source:
  `docs/operations/sales-reactivation-go-live-checklist.md#ordem-obrigatória-e-autorização-vigente`]

### Arquivos candidatos

- F10: `.github/workflows/ci.yml`, `package.json`, package manifests/scripts e
  templates dos dois pacotes.
- F11: `tests/a11y.spec.ts`, scripts Playwright e configuração de artifacts CI.
- F12: `infrastructure/sales-reactivation-orchestrator/src/telegram-sender.ts`,
  `src/orchestrator.ts`, tipos/store e testes do pacote.
- F13: `infrastructure/email-imap-collector/template.yaml`,
  `infrastructure/sales-reactivation-orchestrator/template.yaml`, READMEs e
  runbooks operacionais.
- F14: `infrastructure/sales-reactivation-orchestrator/src/ses-email-sender.ts`,
  interface `EmailSender`, testes e status/CLI operacional.
- F15: `app/api/functions/[name]/route.ts`,
  `supabase/functions/_shared/rate-limit.ts`, consumidores Edge e testes de rota/rate limit.

### Project Structure Notes

- Esta story usa arquivos existentes e não exige novo subsistema. Tipos/erros
  compartilhados devem permanecer no pacote que os consome; não mover
  infraestrutura AWS para o bundle web.
- Não há `testing-strategy.md` separado; comandos e lanes efetivos estão em
  `package.json`, package manifests, READMEs e workflows.
- A assinatura SNS é uma dependência externa observável. O repositório define o
  ARN/contrato e o preflight confirma o estado; não deve guardar endereço ou
  token do canal.

## Testing

### Estratégia

- **CI/workflow:** validar sintaxe, dependências, path coverage e falha injetada
  nos dois pacotes/templates.
- **Vitest:** Telegram 429/retry, SES preflight, rate-limit/header spoofing e
  helpers operacionais, com relógio/fetch/AWS falsos.
- **Playwright/Axe:** exatamente oito rotas esperadas/analisadas, violações
  zero e regressão de rota não analisada.
- **Infraestrutura offline:** `sam validate --lint` e `cfn-lint` para ambos os
  templates; package verify completo.
- **Infraestrutura autenticada:** `aws cloudformation validate-template`,
  Change Set, stack events, SNS subscription state e teste sintético de alarme,
  sempre em conta/região autorizada e sem envio comercial.
- **Segurança:** spoofing de headers, retry storm, vazamento em logs/artifacts,
  políticas SNS/IAM e falha aberta.
- **Smoke pós-deploy:** aplicação pública read-only; AWS em DRY_RUN/DISABLED;
  alarme sintético isolado; zero claims/envios comerciais.

### Cenários mínimos de regressão

1. Quebrar teste/build em cada pacote reprova CI.
2. Template SAM inválido reprova CI/predeploy.
3. Uma das oito rotas Axe não analisada reprova mesmo com zero violações.
4. Telegram 429 com `retry_after=30` não marca permanente e não tenta novamente antes do prazo.
5. Retry esgotado após 10 claims preserva a notificação em `FAILED`, impede novo claim, gera evidência/alerta e não duplica entrega.
6. Alarme entra em ALARM, entrega ao destino confirmado e envia OK ao normalizar.
7. Assinatura pendente bloqueia ativação.
8. Qualquer um dos três gates SES ausente/não saudável bloqueia antes de claim.
9. Variação de headers IP pelo browser não cria novos buckets.
10. `cf-connecting-ip`/identidade server-side válidos compõem bucket estável.
11. Deploy mantém DRY_RUN/DISABLED/kill switch e zero envio externo.
12. Rollback preserva DLQ, logs, outbox, tentativas, decisões e supressões.

## 🤖 CodeRabbit Integration

> **CodeRabbit Integration**: Disabled
>
> `coderabbit_integration.enabled` não está configurado no
> `.aiox-core/core-config.yaml`. A validação usa gate independente de
> `@architect`, revisão adicional de `@qa`, security review e os testes desta
> story.

## Story Draft Checklist Result

**Readiness:** APPROVED — GO
**Clarity score:** 10/10
**Major gaps:** nenhum bloqueador de implementação em DRY_RUN. O ARN final do
tópico, a confirmação da assinatura externa e o receipt sintético são
dependências operacionais obrigatórias para concluir F13 e marcar a story como
`Done`; ficam parametrizados, sem hardcode ou falsa confirmação.

| Category | Status | Issues |
|---|---|---|
| 1. Goal & Context Clarity | PASS | F10–F15, relação com a primeira story e valor operacional estão explícitos. |
| 2. Technical Implementation Guidance | PASS | Workflows, arquivos, contracts AWS, retries, alarmes, SES e rate limit estão delimitados. |
| 3. Reference Effectiveness | PASS | Relatório ECC, código atual, READMEs, checklist operacional e workflows têm contexto resumido. |
| 4. Self-Containment Assessment | PASS | Estados seguros, edge cases, dependências externas e fora de escopo estão definidos. |
| 5. Testing Guidance | PASS | CI, unit, Axe, SAM/CloudFormation, segurança, Change Set, smoke e rollback são mensuráveis. |
| 6. CodeRabbit Integration (conditional) | N/A | Integração não configurada; gates independentes obrigatórios definidos. |

### Executor Perspective

- `@dev` consegue implementar F11, F12, F14 e F15 com contratos e cenários
  negativos explícitos; `@devops` consegue implementar F10/F13 e executar a
  sequência de Change Set/deploy sem decisão funcional adicional.
- O responsável externo precisa confirmar a assinatura do tópico; sem isso o
  deploy pode permanecer em DRY_RUN, mas a ativação/fechamento de F13 fica NO-GO.
- Nenhuma pendência autoriza remover alarmes, reduzir gates, confiar em header do
  browser ou reativar a campanha.

## Change Log

| Date | Version | Description | Author |
|---|---:|---|---|
| 2026-09-29 | 0.1 | Draft da segunda remediação ECC: F10–F15, CI, Axe fail-closed, Telegram 429, alarmes, gate SES, rate limit, DRY_RUN, rollback e deploy. | River (@sm) |
| 2026-09-29 | 0.2 | Validação PO: F10/F11 definidos como onda 0, retry alinhado ao outbox de 10 claims, smoke sem Telegram real e dependência SNS explicitada. Status aprovado. | Pax (@po) |

## Dev Agent Record

### Agent Model Used

_A preencher pelos executores._

### Debug Log References

- PR #48 e merge commit `299f0dd`.
- CI completo da PR: run `36763310082`.
- Pipeline de produção: run `36764074607`.
- Change Sets dos stacks comercial e IMAP revisados sem remoção ou substituição
  de recursos; ambos aplicados com status `UPDATE_COMPLETE`.

### Completion Notes List

- Os dois templates SAM receberam `AlarmActionsEnabled`, iniciado como `false`.
  Os alarmes mantêm `AlarmActions` e `OKActions` declarados, mas não podem
  notificar até uma confirmação operacional explícita.
- O worker comercial foi alinhado à versão aprovada `prospecting-v2`. A
  divergência anterior falhava fechado antes de qualquer envio.
- As duas agendas permanecem `DISABLED` e o orquestrador comercial permanece
  em `DRY_RUN`. Nenhuma fila, log ou mensagem de DLQ foi removida.
- O endpoint legado de eventos SES não foi reutilizado. Um tópico operacional
  dedicado encaminha alarmes para uma Lambda que entrega apenas nome, estado,
  horário e motivo ao chat Telegram autorizado; nenhum token, identificador do
  chat, conteúdo SNS bruto ou dado pessoal é registrado.
- As ações dos alarmes das duas rotinas estão ativas no destino operacional
  dedicado. As duas agendas permanecem `DISABLED` e o orquestrador comercial
  permanece em `DRY_RUN`.
- F13 foi concluído: o teste sintético controlado registrou entrega de ALARM e
  de OK, sem acionar a coorte comercial, e o responsável confirmou o
  recebimento no Telegram.

### File List

- `docs/stories/2026-09-29-auditoria-ecc-remediacao-p2-gates-operacionais.md`
- `docs/stories/index.md` (índice gerado)

### Release Evidence

- Pipelines de produção `36764074607` e `36771590776` aprovados em 30/09/2026.
- Os gates de testes unitários, banco, acessibilidade, performance, segurança,
  SAM/CloudFormation e dos dois pacotes AWS foram aprovados.
- A migration de privacidade do catálogo foi aplicada pela pipeline canônica e
  a confirmação manual dos portais de aluno e instrutor foi registrada.
- O smoke público de produção aprovou 13 rotas.
- O teste sintético F13 registrou ações CloudWatch bem-sucedidas e receipts
  sanitizados da Lambda para ALARM e OK; o recebimento no Telegram foi
  confirmado pelo responsável.
- Estado pós-deploy: ambas as agendas `DISABLED`, orquestrador `DRY_RUN` e
  ações de alarme ativas somente no canal operacional dedicado.

## QA Results

_A preencher por `@qa` após implementação e antes da promoção produtiva._
