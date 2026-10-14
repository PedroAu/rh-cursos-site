# Hotfix: tratar falha de transporte do BFF e guardar logs do CRUD de cursos

## Status

Done

## Executor Assignment

```yaml
executor: "@dev"
quality_gate: "@architect"
quality_gate_tools:
  - route_contract_review
  - security_and_redaction_review
  - state_preservation_review
  - vitest
  - playwright
  - lint
  - typecheck
  - build
assignment_basis: "executor-assignment: API/integration hotfix with security-sensitive BFF boundary"
```

## Story

**As a** administrador responsável pelo catálogo de cursos,
**I want** que uma indisponibilidade de transporte entre o BFF e o Supabase produza uma resposta segura e que o CRUD de cursos seja comprovado com evidências sanitizadas,
**so that** eu possa corrigir e validar a falha de salvamento sem perder o formulário, declarar sucesso falso ou executar escrita em produção.

## Contexto e valor

Ao salvar uma alteração de curso, a interface exibe `Erro ao salvar: Não foi possível sincronizar a alteração com o Supabase.`. O proxy same-origin em `app/api/functions/[name]/route.ts` chama a Edge Function com `fetch`, mas a rejeição de transporte não possui contrato explícito no handler. A exceção pode escapar como erro interno do runtime em vez de uma resposta JSON controlada.

O escopo aprovado é um hotfix brownfield local: reproduzir primeiro a falha, corrigir somente a fronteira de transporte, comprovar Create/Read/Update/Delete de cursos em um ambiente Supabase isolado e guardar os logs fora da aplicação. Esta story não autoriza escrita em produção, deploy, alteração de schema, mudança de autorização, commit, push ou criação de PR.

## Escopo

### Incluído

- Falha de transporte do BFF `GET`/`POST`/`DELETE /api/functions/{name}` quando o `fetch` do upstream rejeita antes de existir uma `Response`.
- Contrato de erro `502`, JSON, `Cache-Control: no-store` e mensagem segura.
- Preservação do formulário e do estado local quando create/update/delete de curso falham.
- Prova isolada do CRUD de cursos: create, read, update, read-after-update e delete/soft-delete.
- Logs e resumo sanitizados em `../outputs/hotfix-crud-cursos-2026-10-14/`, fora de `rh-cursos-site/`.

### Excluído

- Supabase de produção, dados reais, PII real ou uso de credenciais de produção.
- Deploy, publicação, alteração de tráfego, commit, push, PR ou sincronização com ClickUp.
- Retry automático, fila offline, mudança de timeout, alteração de schema/RLS ou troca do contrato de autenticação SSR.
- Redesenho do formulário ou ampliação do CRUD para outros recursos administrativos.

## Acceptance Criteria

1. Um teste vermelho reproduz a rejeição do `fetch` ao upstream e, após a correção, `GET`, `POST` e `DELETE /api/functions/{name}` retornam `502` com `Content-Type: application/json`, corpo `{ "ok": false, "error": <mensagem segura> }` e `Cache-Control` contendo `no-store`.
2. A resposta `502` não expõe URL do upstream, stack trace, causa nativa, request body, cookie, cabeçalhos de autenticação, `apikey`, service-role, token, e-mail administrativo nem qualquer segredo. O registro server-side usa `src/lib/logger.ts` com evento estável e somente `method` + `functionName`; não recebe o objeto de exceção, URL, headers ou body. O teste usa segredo-armadilha e comprova sua ausência tanto na resposta quanto nos argumentos enviados ao logger.
3. Respostas existentes continuam compatíveis: autorização fail-closed (`401`/`403`/`503`), limite de corpo (`413`), `Content-Type` inválido (`415`), função ausente (`404`) e passthrough de uma resposta válida do upstream não mudam de semântica; toda saída do proxy continua `no-store`.
4. Quando create ou update de curso recebe a falha de transporte, o modal permanece aberto, todos os valores digitados permanecem no formulário, a coleção local não é alterada e nenhum toast de sucesso é emitido; aparece somente feedback de erro acionável. Quando delete falha, o item e sua posição original são restaurados.
5. O CRUD de cursos é executado somente após `tests/helpers/safe-writable-env.ts` aprovar um destino `isolated-test`, nunca produção: (a) criar curso sintético único; (b) ler pelo read model administrativo e confirmar os valores persistidos; (c) editar ao menos título e um campo adicional; (d) reler e confirmar os novos valores; (e) excluir pelo contrato administrativo; (f) confirmar ausência na leitura normal e executar cleanup idempotente mesmo após falha intermediária.
6. A execução isolada produz evidência em `../outputs/hotfix-crud-cursos-2026-10-14/` com, no mínimo, `route-transport-tests.log`, `course-crud-e2e.log` e `summary.md`. O resumo registra data/hora, SHA-base, comandos, ambiente classificado apenas como `isolated-test`, etapas C/R/U/D, status HTTP/resultados, cleanup e resultado final.
7. Os artefatos de evidência são sanitizados: não contêm cookies, tokens, senhas, chaves Supabase, cabeçalhos `Authorization`/`apikey`, payload completo, stack com segredo, PII real ou valores de `.env*`. Dados de teste usam marcador sintético e o relatório inclui verificações negativas de ausência desses materiais.
8. Passam os testes focados da rota, store/config do curso e CRUD E2E isolado, além de `npm run lint`, `npm run typecheck` e `npm run build`; cada falha real permanece explícita no resumo e bloqueia a conclusão, sem converter teste não executado em sucesso.
9. `@architect` revisa o diff antes da transição de `InProgress` para `Review`/`Done`, cobrindo contrato HTTP, fronteira BFF/Edge, `no-store`, ausência de vazamento, preservação de estado e suficiência dos logs. O status `Approved` autoriza somente a implementação local descrita nesta story; nenhum deploy, commit, push ou PR é executado.

## Tasks / Subtasks

- [x] **Tarefa 1 — Congelar baseline e preparar evidência isolada** (AC: 5, 6, 7, 9)
  - [x] Registrar `git status --short --branch` e `git rev-parse HEAD` no resumo sem modificar, limpar ou incorporar trabalho preexistente.
  - [x] Criar `../outputs/hotfix-crud-cursos-2026-10-14/` fora da aplicação e manter `.env*`, credenciais e payloads fora dos logs.
  - [x] Validar o destino com `assertSafeWritableIntegrationEnv()` antes de qualquer escrita; abortar fail-closed se a guarda não aprovar `E2E_TARGET_KIND=isolated-test` ou se o project ref coincidir com produção.

- [x] **Tarefa 2 — RED: reproduzir a falha de transporte do BFF** (AC: 1, 2, 3)
  - [x] Em `src/__tests__/app/api/functions-route.test.ts`, simular `fetch` rejeitado com erro sintético que contenha uma URL/segredo-armadilha reconhecível.
  - [x] Exigir `502`, envelope JSON estável, `Content-Type: application/json`, `Cache-Control: no-store` e ausência do texto-armadilha na resposta.
  - [x] Espionar o logger e exigir evento estável com somente `method` + `functionName`, sem objeto de exceção, URL, headers, body ou segredo-armadilha.
  - [x] Cobrir os métodos exportados `GET`, `POST` e `DELETE`, sem relaxar os testes existentes de auth, headers, body size e passthrough.
  - [x] Executar o teste antes da correção e guardar o resultado vermelho em `route-transport-tests.log` com segredo-armadilha previamente neutralizado no artefato.

- [x] **Tarefa 3 — GREEN: conter a rejeição de transporte no proxy** (AC: 1, 2, 3)
  - [x] Ajustar `app/api/functions/[name]/route.ts` no menor ponto comum em torno do transporte ao upstream.
  - [x] Retornar erro seguro `502` em JSON quando não houver `Response` do upstream; preservar `applyNoStore` como ponto único de saída.
  - [x] Registrar somente um evento estável via `src/lib/logger.ts`, com `method` e `functionName`; não passar o erro capturado nem registrar request body, cookies, URL, headers privados ou valores de credenciais; não adicionar retry automático.
  - [x] Reexecutar os testes focados e guardar a evidência verde no mesmo log, separada do RED por rótulos claros.

- [x] **Tarefa 4 — Provar preservação do formulário e do estado** (AC: 4)
  - [x] Adicionar teste da configuração de `courses` em `src/__tests__/lib/admin-resource-configs.test.ts` para rejeição no save: modal não fecha, draft permanece e não há sucesso.
  - [x] Adicionar testes de `upsertCourse` em `src/__tests__/lib/app-store.test.ts` para create/update rejeitados sem mutação local.
  - [x] Confirmar o rollback de `deleteCourse` com restauração do item na posição original após rejeição.
  - [x] Não implementar fechamento automático, limpeza do form ou atualização otimista para create/update.

- [x] **Tarefa 5 — Executar CRUD completo em ambiente isolado** (AC: 5, 6, 7)
  - [x] Reutilizar/estender `tests/admin-crud.spec.ts` para tornar explícitas as etapas create, read, update, read-after-update e delete de um curso sintético.
  - [x] Confirmar create/update/delete pelas mutações de `/api/functions/admin-resources` com sessão SSR válida e confirmar read/read-after-update via `/api/admin/courses`; uma exclusão física direta pode existir somente como cleanup idempotente de último recurso, nunca como evidência do `D` funcional.
  - [x] Garantir cleanup em `finally` ou mecanismo equivalente, com delete idempotente e registro do resultado, inclusive após falha intermediária.
  - [x] Capturar saída e resultado em `course-crud-e2e.log`; não registrar payload completo nem variáveis de ambiente.

- [x] **Tarefa 6 — Gates, sanitização e resumo** (AC: 6, 7, 8)
  - [x] Executar testes focados da rota, `app-store` e `admin-resource-configs`, depois o cenário Playwright de cursos no ambiente isolado. (Focados `84/84` PASS; CRUD Playwright `1/1` PASS após setup e restart exclusivamente locais.)
  - [x] Executar `npm run lint`, `npm run typecheck` e `npm run build`, registrando exit code e escopo real de cada gate no `summary.md`.
  - [x] Fazer varredura negativa dos artefatos por nomes de variáveis sensíveis, padrões Bearer/JWT, cookies, e-mails reais e valores conhecidos de segredo sem imprimir os próprios segredos.
  - [x] Registrar bloqueios e testes não executados como `BLOCKED`/`NOT RUN`; não declarar persistência, produção ou entrega por inferência.

- [x] **Tarefa 7 — Revisões independentes** (AC: 2, 3, 4, 7, 9)
  - [x] `@architect` revisa a fronteira BFF → Edge, a escolha de `502`, o `no-store`, a compatibilidade dos contratos e a preservação do estado. Veredito: `APPROVED`.
  - [x] `@qa` revisa a prova C/R/U/D, cleanup, logs sanitizados e asserções negativas antes de qualquer transição para `Done`. Veredito final: `PASS` — AC1 a AC9 atendidos.
  - [x] Registrar vereditos e pendências na própria story; não executar deploy, commit, push ou PR. `@architect`, code-review e `@qa`: `APPROVED` após a rodada sucessora imutável `runs/20261014T181932-0300`.

## Dev Notes

### Fontes verificadas

- O mapa atual identifica Next.js App Router + Supabase/SSR/Route Handlers/Edge Functions, Vitest/Testing Library e Playwright, e localiza o CRUD compartilhado em `src/views/admin/AdminResourcePage.tsx` e o estado em `src/lib/app-store.tsx`. [Fonte: `docs/ARCHITECTURE.md#stack-verificado`; `docs/ARCHITECTURE.md#encontrar-uma-responsabilidade`]
- O browser deve chamar o BFF same-origin; mutações administrativas e a decisão de identidade/papel permanecem no servidor, com service-role restrita ao canal server-side e nunca exposta em resposta/log. [Fonte: `docs/architecture/adr-016-identidade-bff-rec201.md#d4--limites-do-bff-operações-privilegiadas-resolvem-no-servidor-browser-chama-same-origin-ratificada-princípio`; `docs/architecture/adr-016-identidade-bff-rec201.md#addendum-d4-a--fronteira-executável-bff--edge-no-rollout-de-rec-204-ratificada`]
- As respostas da API usam JSON e envelope `{ ok, error }`; `admin-resources` é interno ao BFF e aceita identidade SSR encaminhada server-side. [Fonte: `docs/api/README.md#convenções-gerais`; `docs/api/edge-functions.md#post-functionsv1admin-resources`]
- O CRUD de cursos usa `upsert` para criar/atualizar e `delete` para soft-delete; a leitura administrativa é `GET /api/admin/courses`. [Fonte: `docs/api/edge-functions.md#post-functionsv1admin-resources`; `docs/api/README.md#índice-de-endpoints`]
- Testes com escrita devem passar por `tests/helpers/safe-writable-env.ts`; produção aceita apenas smoke de leitura, nunca CRUD. [Fonte: `docs/architecture/plano-implementacao-identidade-rh-2026-10.md#contratos-dados-e-acesso`]
- A story de privacidade anterior exige `no-store` em respostas autenticadas e logs sem tokens/PII desnecessária; a prova deve usar dados sintéticos e asserções negativas. [Fonte: `docs/stories/2026-07-17-rec-408-endurecer-csp-cache-logs-privacidade.md#estratégia-de-testes`]
- A prova de persistência anterior define o ciclo criar → consultar → recarregar → editar → consultar novamente e exige que erros/timeouts preservem valores sem sucesso falso. [Fonte: `docs/stories/2026-07-24-epic19-story6-prova-persistencia-fechamento.md#acceptance-criteria`; `docs/stories/2026-07-24-epic19-story6-prova-persistencia-fechamento.md#critério-de-fechamento`]

### Estado atual verificado do código

- `app/api/functions/[name]/route.ts` aplica `applyNoStore` nos três métodos exportados, mas o `fetch(upstreamUrl, ...)` não está contido por um contrato de erro de transporte.
- `src/lib/app-store.tsx` só aplica create/update de curso ao estado depois de `persistAdminMutation` resolver; delete é otimista e possui restauração em `catch`.
- `src/lib/admin-resource-configs.tsx` fecha o modal de cursos somente após `store.upsertCourse` resolver; em rejeição, mantém o form local e mostra `Erro ao salvar: ...`.
- `tests/admin-crud.spec.ts` já possui guarda fail-closed de ambiente e cenários de cursos com create/edit/delete; esta story deve consolidar explicitamente C/R/U/D e evidência sanitizada, não criar um segundo harness concorrente sem necessidade.

### Arquivos principais previstos

- `app/api/functions/[name]/route.ts`
- `src/lib/app-store.tsx`
- `src/__tests__/app/api/functions-auth-rollout-route.test.ts`
- `src/__tests__/app/api/functions-route.test.ts`
- `src/__tests__/lib/admin-resource-configs.test.ts`
- `src/__tests__/lib/app-store.test.ts`
- `tests/admin-crud.spec.ts`
- `../outputs/hotfix-crud-cursos-2026-10-14/route-transport-tests.log`
- `../outputs/hotfix-crud-cursos-2026-10-14/course-crud-e2e.log`
- `../outputs/hotfix-crud-cursos-2026-10-14/summary.md`

### Project Structure Notes

- O hotfix respeita o BFF canônico existente; não cria endpoint paralelo nem acesso direto do browser ao Supabase administrativo.
- Os logs de teste ficam deliberadamente fora de `rh-cursos-site/`, sob o diretório irmão `outputs/`, para não integrar bundle, artefato de deploy ou fonte da aplicação.
- Não há necessidade prevista de migration, alteração de RLS, dependência nova ou mudança de OpenAPI além de documentar `502` se o contrato versionado estiver sem essa resposta.

## Testing

### Testes focados obrigatórios

- `src/__tests__/app/api/functions-route.test.ts`: rejeição de transporte, `502` JSON, `no-store`, não vazamento e regressão dos contratos existentes.
- `src/__tests__/lib/admin-resource-configs.test.ts`: modal/draft preservados e ausência de falso sucesso.
- `src/__tests__/lib/app-store.test.ts`: create/update sem mutação em falha; delete com rollback estável.
- `tests/admin-crud.spec.ts`: C/R/U/D real de curso somente em projeto isolado aprovado pela guarda.

### Gates

- `npm run lint`
- `npm run typecheck`
- `npm run build`
- Testes focados Vitest e Playwright no mesmo checkout/SHA-base registrado.

### Evidência e limites da conclusão

- Teste unitário com upstream mockado prova o contrato do BFF, não conectividade real do Supabase.
- CRUD E2E em projeto isolado prova aquele destino e aquela execução, não produção.
- Build/lint/typecheck não provam persistência.
- Qualquer indisponibilidade do ambiente isolado deve ser registrada como bloqueio; não trocar silenciosamente para produção.

## Riscos e rollback

- **Risco de vazamento em evidência:** mitigar com dados sintéticos, logs resumidos e varredura negativa antes do handoff.
- **Risco de mascarar erro do upstream:** limitar o novo `502` à rejeição de transporte; respostas HTTP existentes do upstream continuam passthrough.
- **Risco de falso sucesso local:** manter alteração de create/update posterior à confirmação e rollback de delete.
- **Rollback:** reverter somente o changeset deste hotfix e seus testes; não restaurar tratamento que exponha exceção bruta. Logs são evidência append-only da execução e não devem ser usados como fonte de credencial.

## 🤖 CodeRabbit Integration

> **CodeRabbit Integration**: Disabled
>
> `coderabbit_integration.enabled` não está habilitado em `.aiox-core/core-config.yaml`. A validação usa revisão manual de `@architect`, com verificação independente de `@qa` para testes e evidências.

### Story Type Analysis

- **Primary Type:** API / Integration
- **Secondary Type(s):** Security, Frontend state, Testing
- **Complexity:** Medium — mudança pequena de runtime com efeitos em contrato HTTP, UX de formulário e prova de persistência isolada.

### Manual review focus

- O `502` existe somente para falha de transporte e continua coberto por `applyNoStore`.
- Nenhuma informação sensível aparece na resposta ou nos artefatos de teste.
- Create/update não mutam estado antes da confirmação; delete restaura exatamente o item removido.
- A guarda de ambiente impede produção antes da primeira escrita.

## Story Draft Checklist — @sm

| Categoria | Resultado | Evidência |
|---|---|---|
| Goal & Context Clarity | PASS | Problema, valor, escopo e exclusões estão explícitos. |
| Technical Implementation Guidance | PASS | Fronteiras, arquivos, contrato `502` e outputs foram identificados. |
| Reference Effectiveness | PASS | Fontes apontam para seções específicas e o contexto crítico está resumido. |
| Self-Containment | PASS | Edge cases de transporte, estado, cleanup, segurança e bloqueios estão descritos. |
| Testing Guidance | PASS | TDD RED/GREEN, testes unitários, C/R/U/D E2E, gates e limites de evidência definidos. |
| CodeRabbit Integration | N/A | Integração não habilitada no core config; revisão manual especificada. |

## Change Log

| Date | Version | Description | Author |
|---|---:|---|---|
| 2026-10-14 | 0.1 | Draft brownfield criado para tratar falha de transporte do BFF e produzir logs sanitizados do CRUD isolado de cursos. Nenhum código, teste, deploy, commit ou ação externa executado. | `@sm` (River) |
| 2026-10-14 | 0.2 | Validação PO estrita concluída com GO: lifecycle harmonizado para `Approved`, contrato de log server-side reduzido a metadados seguros e prova do delete separada do cleanup físico. Nenhum código, teste, deploy, commit ou serviço externo executado. | `@po` (Pax) |
| 2026-10-14 | 0.3 | Implementado tratamento de transporte `502` com TDD e provas de preservação de estado; logs sanitizados e gates estáticos concluídos. CRUD local isolado permanece bloqueado por HTTP 403 no create, sem fallback de produção. | `@dev` (Dex) |
| 2026-10-14 | 0.4 | Findings de review corrigidos: feedback 502 único, draft/setForm comprovado, cleanup sintético defensivo, regressões 404/415/no-store ampliadas e CRUD C/R/U/R/D local isolado aprovado após setup seguro. Status movido para `Review`; revalidação independente permanece pendente. | `@dev` (Dex) |
| 2026-10-14 | 0.5 | Proveniência corrigida sem alterar código nem reexecutar CRUD: criada rodada canônica imutável `runs/20261014T181400-0300`, com Vitest read-only `84/84`, snapshot do CRUD ligado ao hash fonte, consulta local com zero resíduos `[E2E]`, ledger e manifesto SHA-256. Architect `APPROVED`; QA/code-review `CHANGES REQUESTED` por proveniência e revalidação pendente. | `@dev` (Dex) |
| 2026-10-14 | 0.6 | Correção documental solicitada por QA: criada rodada sucessora imutável `runs/20261014T181932-0300`, derivada por hashes da rodada anterior. A nova summary é autocontida com data/run ID, SHA-base, comandos completos, ambiente, C/R/U/R/D, ausência, cleanup, resultado e limites. Nenhum código, teste ou CRUD foi reexecutado; QA permanece pendente. | `@dev` (Dex) |
| 2026-10-14 | 1.0 | Revalidação independente concluída: `@architect`, code-review e `@qa` aprovaram; AC1–AC9 passaram, manifestos predecessor/sucessor validaram `4/4`, sanitização teve zero achados e não restaram cursos sintéticos. Story movida para `Done`, sem commit, deploy, push ou PR. | `@qa` (Quinn) |

## PO Validation

**Decision:** GO
**Implementation Readiness:** 10/10
**Confidence:** High
**Validated by:** `@po` (Pax) — 2026-10-14

### Resultado

- Template e executor assignment: PASS — seções obrigatórias presentes; `@dev` e `@architect` são distintos e coerentes com hotfix de API/integração.
- Critérios e cobertura: PASS — os nove ACs possuem tarefas rastreáveis para transporte, regressão, preservação do formulário/estado, CRUD completo, sanitização, gates e revisão independente.
- Segurança: PASS — escrita limitada a `isolated-test`, produção bloqueada fail-closed, sessão SSR preservada e resposta/log sem credenciais, PII ou exceção bruta.
- Testabilidade e evidência: PASS — RED/GREEN, Vitest, Playwright, read-after-update, delete funcional, cleanup idempotente, logs com escopo real e varredura negativa estão explícitos.
- Brownfield e rollback: PASS — integração e contratos existentes são preservados; rollback limita-se ao changeset deste hotfix e não reintroduz exceção bruta.
- CodeRabbit: N/A — integração não habilitada no core config; revisão manual independente de `@architect` e `@qa` definida.
- Autorizações externas: PASS — story não autoriza produção, deploy, commit, push, PR ou sincronização externa.

### Ajustes aplicados durante a validação

- Removida a contradição entre `Approved` e a exigência anterior de permanecer `Draft`.
- Fixado o contrato de observabilidade em evento estável com somente `method` + `functionName`, coberto por teste com segredo-armadilha.
- Separada a prova do `DELETE` pelo BFF administrativo do cleanup físico idempotente de último recurso.

### Handoff

Story pronta para `@dev *develop`; a aprovação cobre somente implementação e testes locais no ambiente isolado. `@architect` mantém o quality gate obrigatório antes de `Review`/`Done`, com revisão adicional de `@qa` sobre CRUD e evidências.

## Dev Agent Record

### Agent Model Used

GPT-5 Codex

### Debug Log References

- Rodada canônica sucessora: `../outputs/hotfix-crud-cursos-2026-10-14/runs/20261014T181932-0300/`
  - `route-transport-tests.log`
  - `course-crud-e2e.log`
  - `summary.md`
  - `evidence-ledger.md`
  - `manifest.sha256`
- Rodada predecessora preservada: `../outputs/hotfix-crud-cursos-2026-10-14/runs/20261014T181400-0300/`, ligada pelo ledger e hashes da sucessora.
- Os três artefatos top-level permanecem intactos como fontes históricas; a cadeia imutável começou na predecessora e continua na rodada sucessora acima.

### Completion Notes List

- RED reproduziu rejeição de transporte para `GET`/`POST`/`DELETE`; GREEN contém a exceção e retorna `502` JSON `no-store` sem segredo.
- Logger recebe somente evento estável, método e nome allowlisted da função.
- Testes confirmam modal/draft preservados, create/update sem mutação e rollback de delete na posição original.
- Supabase local isolado foi preparado pelo script seguro, `ALLOW_LOCALHOST=true` foi confirmado sem expor o ambiente e somente a stack local foi reiniciada; a guarda classificou o destino como `isolated-test`.
- CRUD real passou `1/1`: create e update pelo BFF, duas leituras administrativas, delete funcional e confirmação de ausência; cleanup idempotente por ID foi executado no `finally`.
- O fluxo integrado de save com uma `Response` 502 real emite exatamente um feedback, preserva o modal e não emite sucesso; o teste de draft também comprova que `setForm` não foi chamado.
- Focados `84/84`, OpenAPI `15/15`, lint/drift, lint de código, typecheck, build, graphify e varredura sanitizada passaram; revisão independente final aprovada.
- Rodada canônica de proveniência criada sem reexecutar CRUD nem alterar código: novo Vitest read-only `84/84`, snapshot ligado ao SHA-256 da fonte, zero resíduos locais `[E2E]`, manifesto íntegro e arquivos em modo somente leitura.
- Correção documental de QA concluída em rodada sucessora, sem reexecução funcional: summary autocontida, derivação explícita, manifesto validado, sanitização PASS e cinco arquivos `0444`.

### File List

#### Criado nesta preparação

- `docs/stories/2026-10-14-hotfix-transporte-bff-logs-crud-cursos.md`

#### Alterado/gerado pelo executor

- `app/api/functions/[name]/route.ts`
- `src/__tests__/app/api/functions-route.test.ts`
- `src/__tests__/lib/admin-resource-configs.test.ts`
- `src/__tests__/lib/app-store.test.ts`
- `tests/admin-crud.spec.ts`
- `tests/helpers/integration-env.ts`
- `docs/api/openapi.yaml`
- `graphify-out/.graphify_labels.json`
- `graphify-out/GRAPH_REPORT.md`
- `graphify-out/cache/stat-index.json`
- `graphify-out/graph.json`
- `graphify-out/manifest.json`
- `docs/stories/2026-10-14-hotfix-transporte-bff-logs-crud-cursos.md`
- `../outputs/hotfix-crud-cursos-2026-10-14/`
- `../outputs/hotfix-crud-cursos-2026-10-14/runs/20261014T181400-0300/`
- `../outputs/hotfix-crud-cursos-2026-10-14/runs/20261014T181932-0300/`

## QA Results

### Vereditos independentes

- `@architect`: `APPROVED` para contrato HTTP, fronteira BFF → Edge, `no-store`, preservação de estado e implementação.
- `@qa`/code-review: `APPROVED` após a correção de proveniência e a criação da rodada sucessora imutável.
- Remediação de proveniência: rodada canônica `runs/20261014T181400-0300` criada sem novo CRUD e sem alteração de código; cadeia começa no ledger/manifesto dessa rodada.
- Correção documental adicional pedida por QA: rodada sucessora `runs/20261014T181932-0300` criada e ligada à predecessora por hashes; sua própria summary contém todos os campos de execução e limites exigidos. Nenhum CRUD/teste foi reexecutado.
- `@qa`: `PASS` final — AC1 a AC9 atendidos; story autorizada a transicionar para `Done`.

### Remediação dos findings — 2026-10-14

- PASS — teste integrado reproduziu o defeito com `2` feedbacks em RED e confirmou exatamente `1` feedback em GREEN para uma resposta HTTP `502` real.
- PASS — draft preservado com asserção explícita de que `setForm` não foi chamado; modal permanece aberto e não há sucesso falso.
- PASS — cleanup do CRUD usa ID quando disponível e fallback restrito a títulos com prefixo sintético `[E2E]` quando o ID não chega; o fallback não participa da prova do `D`.
- PASS — regressões de `404` e `415` adicionadas; `Cache-Control: no-store` comprovado em `401`, `403`, `413`, `404` e `415`.
- PASS — setup local seguro e restart apenas da stack Supabase local; guarda aprovou `isolated-test`; CRUD C/R/U/R/D `1/1` passou sem fallback remoto.
- PASS — focados `84/84`, OpenAPI lint/drift e `15/15`, lint com zero erros, typecheck, build e graphify.
- PASS — logs reescritos cronologicamente com `[WORKSPACE]`; varredura negativa inclui segredos, autenticação, e-mail não sintético e PII de filesystem.

Revalidação final de `@qa` concluída com `PASS`; story encerrada em `Done`.
