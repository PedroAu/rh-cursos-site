# Story REC-412: Isolar E2E com escrita no CI

> **Rastreabilidade:** esta story foi criada originalmente com o ID duplicado `REC-409`. O ID canônico passa a ser `REC-412`; o nome físico do arquivo foi preservado para não quebrar referências históricas.

## Status

Done — código, guardas, Environment GitHub `e2e`, credenciais por nome, sincronização remota e primeiro CI integral isolado foram verificados

## Contexto

O job E2E do GitHub Actions executava cenários com escrita usando o Environment
`production`, mas sem as guardas e credenciais do projeto Supabase isolado. A
recusa de `assertSafeWritableIntegrationEnv` é o comportamento correto e não
uma regressão da Epic 20.

## Acceptance Criteria

1. **Given** um PR ou push comum, **when** o CI executa browser checks,
   **then** ele roda apenas build e acessibilidade sem segredos de produção
   nem flags de escrita.
2. **Given** um PR interno ou push autorizado, **when** a suíte completa é
   executada, **then** ela usa apenas o Environment GitHub `e2e`, com URL,
   refs e credenciais do projeto Supabase isolado.
3. **Given** um PR de fork, **when** o CI é disparado, **then** nenhum segredo
   de E2E é exposto e `pull_request_target` não é usado.
4. **Given** o pipeline de produção, **when** o smoke é executado,
   **then** ele permanece no Environment `production`, limita-se a rotas
   públicas e não habilita escritas no banco.
5. **Given** duas execuções de E2E de integração, **when** ambas usarem o
   mesmo projeto isolado, **then** elas são serializadas.

## Tasks

- [x] Separar checks públicos, E2E de integração e smoke de produção no CI.
- [x] Mapear secrets/variables do Environment `e2e` para o job de integração.
- [x] Executar checks públicos de acessibilidade com baseline determinístico,
  sem rede Supabase.
- [x] Documentar a configuração e os limites de segurança.
- [x] Criar o Environment `e2e` no GitHub e cadastrar secrets/variables.
- [x] Sincronizar migrations e Edge Functions no projeto Supabase de teste.
- [x] Confirmar a primeira execução remota verde e encaminhar para gate QA.

## Escopo e segurança

- Não altera regra de negócio, schema, RLS ou a proteção fail-closed dos testes.
- É explicitamente independente da Epic 20.
- Produção nunca pode ser declarada como `E2E_SUPABASE_PROJECT_REF`.
- Não usar `pull_request_target` para contornar a ausência de secrets em forks.

## Arquivos alterados

- `.github/workflows/ci.yml`
- `package.json`
- `tests/smoke-crawl.spec.ts`
- `docs/CONTRIBUTING.md`
- `docs/guides/e2e-isolated-supabase-ci.md`

## Validação local

- 2026-08-11: o ambiente Supabase local isolado foi iniciado com `supabase start`, as migrations e Edge Functions locais ficaram disponíveis, e `npm test` passou com 184/184 testes.
- Na validação local de 11/08/2026, os três itens remotos ainda permaneciam abertos: criação do Environment `e2e` no GitHub, sincronização do projeto Supabase remoto de teste e primeira execução remota verde. A reconciliação abaixo registra o fechamento posterior.

## Reconciliação remota — 27/10/2026

- Environment GitHub `e2e` existente e ativo;
- secrets `E2E_AUTH_SESSION_SECRET`, `E2E_SUPABASE_ACCESS_TOKEN`, `E2E_SUPABASE_FUNCTIONS_URL`, `E2E_SUPABASE_PUBLISHABLE_KEY`, `E2E_SUPABASE_SERVICE_ROLE_KEY` e `E2E_SUPABASE_URL` conferidos apenas por nome;
- `E2E_SUPABASE_PROJECT_REF=rajjoakjkmmzcwtabuxx` distinto de `PRODUCTION_SUPABASE_PROJECT_REF=hwpsrujkxjhmmwphqdlz`;
- job [E2E Integration (isolated Supabase)](https://github.com/PedroAu/rh-cursos-site/actions/runs/40530109259/job/122280268686) sincronizou as Edge Functions isoladas, executou build e concluiu a suíte completa com escrita isolada;
- pipeline integral [40530109259](https://github.com/PedroAu/rh-cursos-site/actions/runs/40530109259) finalizado com `success`.

Os três itens antes externos estão comprovados. O smoke de produção permanece separado, público e somente leitura; nenhuma credencial ou escrita de produção foi usada no E2E.
