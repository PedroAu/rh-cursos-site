# Reconciliação do hardening de segurança

Status: Done localmente em 2026-10-26 e publicado em produção em 27/10/2026; medição longitudinal de produção permanece aberta.

## Escopo reconciliado

- [x] Validar origem e Fetch Metadata em mutações de autenticação contra `NEXT_PUBLIC_APP_URL`.
- [x] Limitar corpos HTTP por bytes durante o streaming, sem confiar apenas em `Content-Length`.
- [x] Validar o payload público de leads antes de qualquer cliente com `service_role`.
- [x] Revalidar papel administrativo no perfil e garantia MFA atual antes de acesso privilegiado.
- [x] Manter cookies SSR `HttpOnly`, `SameSite=Lax` e `Secure` em produção, exceto no E2E integralmente loopback.
- [x] Aplicar CSP com nonce novo às áreas sensíveis, preservando cache público e forçando documento novo na transição público → sensível.
- [x] Negar flags de teste no checker de ambiente de produção.
- [x] Manter o teste de dependências como gate de CI e de preparação do deploy.
- [x] Provar as ACLs editoriais e de MFA em banco isolado.

## Evidência no candidato local

- `npm run lint`: PASS.
- `npm run typecheck`: PASS.
- Vitest: 142 arquivos e 1.250 testes, PASS.
- Banco isolado: 30 arquivos e 538 asserções pgTAP, mais concorrência de matrícula, importação e CRM, PASS.
- Playwright de segurança: 3/3, incluindo bloqueio de script inline, reload da transição para login e negação de origem estrangeira.
- `next build`: PASS, 51 páginas geradas; rotas sensíveis dinâmicas.
- `opennextjs-cloudflare build`: PASS após o ajuste final do boundary; `.open-next/worker.js` gerado.

## Decisões de reconciliação

A story antiga `2026-10-13-auditoria-seguranca-ecc.md` permanece preservada no checkout de origem como registro histórico, mas não foi copiada literalmente porque mistura código, medições antigas e alegações de publicação externa. Somente mudanças reproduzidas e aprovadas pelos gates locais acima foram incorporadas. O `origin/main` mais novo foi mantido quando já continha uma evolução equivalente ou mais segura, inclusive a identidade de rate limit do Edge, os mapeamentos de erro de inscrição e os gates atuais do workflow.

## Limites

O estado original prova implementação e testes locais no código corrente. A release posterior prova que o commit foi publicado, as migrations ficaram sincronizadas até `20261027112000`, o frontend e as Edge Functions foram implantados e os smokes negativos seguros passaram. Ela não prova ausência longitudinal de incidentes, cobertura manual completa, pagamento real nem entrega real de mensagens.

Evidência pós-publicação: [`docs/qa/release-production-2026-10-27.md`](../qa/release-production-2026-10-27.md).
