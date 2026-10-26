# Candidato local de release — 26/10/2026

## Identidade e escopo

- Baseline remoto reconciliado: `origin/main` em `a4cc03f7b25e8ab7a7cb7c23ad150b36a12ccdd7`.
- Branch local isolada: `codex/sync-origin-main-4cfef9d`.
- O candidato imutável é o commit final que contém este documento; o SHA exato deve ser informado no handoff depois dos gates pós-commit.
- O checkout original `rh-cursos-site` foi preservado sem limpeza, reset, commit ou sobrescrita. No fechamento deste documento ele continua com 250 entradas no `git status --porcelain`.

Este candidato conclui o escopo implementável e verificável localmente. Ele não autoriza nem afirma deploy, migration remota, alteração de secrets, publicação editorial, pagamento, envio comercial, gasto, ativação de schedule ou qualquer outra operação externa.

## Incrementos reconciliados

1. baseline seguro sobre o `origin/main`, dependências sem advisory e CRM local;
2. hardening de autenticação, origem, corpo, perfil/MFA, cookies, CSP e navegação sensível;
3. avisos Telegram pós-persistência, sem CPF e sem envio real;
4. guia informativo do Processo da RH;
5. copy pública aprovada, SEO e baselines revisados;
6. cache regional do OpenNext/Cloudflare com ISR, SSG e verificador pós-deploy;
7. fábrica editorial com 14 rascunhos e nenhuma publicação;
8. linha do tempo de e-mails e coletor IMAP validados localmente;
9. disposição auditável das 176 stories;
10. referência visual congelada restaurada, com 13/13 artefatos validados pelo manifesto SHA-256.

## Disposição das stories

O índice gerado por `npm run docs:stories:index` é a autoridade de fechamento:

| Disposição | Quantidade | Significado |
|---|---:|---|
| Done | 141 | Escopo documentado concluído. |
| Approved | 2 | Escopo aprovado e encerrado. |
| Deferred | 6 | Expansão pós-MVP, decisão de produto ou infraestrutura remota explicitamente pendente. |
| Review Gate Deferred | 27 | Implementação local concluída; revisão humana, publicação ou gate externo não autorizado. |

O gerador falha se voltar a existir story `Draft`, `In Progress`, `Ready`, `Blocked` ou `Unknown`. Diferir um gate humano/externo não equivale a afirmar que ele foi executado.

## Gate de fechamento pós-commit

O commit que contém este documento só pode ser entregue como candidato depois de todos os comandos abaixo passarem sem nova alteração de arquivos rastreados:

```bash
npm audit --omit=dev
npm run lint
npm run typecheck
npm run test:unit
npm run test:db
npm run docs:api:lint
npm run docs:api:check-drift
npm run docs:stories:index
npm run validate-design-system
npm run verify:imap-collector
npm run test:dependencies
npm run test:workers-runtime
node scripts/build-playwright-app.mjs
node scripts/run-playwright-test-build.mjs --project=functional
node scripts/run-playwright-test-build.mjs tests/a11y.baseline.spec.ts --project=baseline-desktop --project=baseline-mobile
node scripts/run-playwright-test-build.mjs tests/visual.baseline.spec.ts --project=visual-desktop --project=visual-mobile
npm run build:workers
npx wrangler deploy --dry-run
```

O build Playwright dedicado comprova o build Next.js do mesmo conteúdo com ambiente local controlado. O build OpenNext e o dry-run do Wrangler comprovam empacotamento e reconhecimento local dos bindings, não comportamento em produção.

## Exclusões deliberadas do checkout original

| Item não portado | Disposição |
|---|---|
| `worker-rescue.mjs` | Artefato histórico de rollback, supersedido pelo cache OpenNext restaurado e seus testes de contrato/runtime. |
| patch antigo `@opennextjs/aws` | Stack não usada pelo candidato Cloudflare atual. |
| `supabase/snapshots/` | Snapshots operacionais não entram no release; migrations versionadas e banco isolado são a fonte verificável. |
| `graphify-out/` | Saída gerada, sem autoridade sobre runtime ou release. |
| `squads/` e agentes locais | Artefatos operacionais paralelos, fora do produto web e sem autorização para execução. |
| pesquisas e playbooks comerciais não vinculados ao runtime | Mantidos no checkout original para revisão editorial/comercial; não autorizam prospecção ou envio. |
| stories e relatórios históricos duplicados | Substituídos pelo índice atual e pelos documentos de reconciliação; não foram copiados para evitar duas autoridades conflitantes. |

## Rollback e operação

- Antes de qualquer publicação futura, fixar o SHA deste candidato e comparar o ambiente remoto com as migrations, secrets e bindings exigidos.
- Rollback local: reverter os commits do candidato em ordem inversa ou abandonar a branch isolada; o checkout original permanece intacto.
- Rollback remoto não foi ensaiado nem executado nesta rodada porque nenhum deploy ou migration remota foi autorizado.
- Qualquer liberação real exige novo gate humano com plano de deploy, preflight de secrets, backup, janela, smoke produtivo e critério de retorno.
