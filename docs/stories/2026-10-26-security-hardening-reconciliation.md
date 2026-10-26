# Reconciliação do hardening de segurança

Status: Done localmente em 2026-10-26. Nenhum deploy, migration remota ou alteração de ambiente externo faz parte desta entrega.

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

Este estado prova implementação e testes locais no código corrente. Não prova que o commit foi enviado, implantado, que migrations foram executadas remotamente, nem que o comportamento de produção foi medido após deploy.
