# Gate do baseline de integração — 26/10/2026

**Veredito:** PASS local para o baseline técnico; ainda não é uma release autorizada.

## Identificação

| Item | Valor |
| --- | --- |
| Base reconciliada | `origin/main` em `a4cc03f7b25e8ab7a7cb7c23ad150b36a12ccdd7` |
| Branch local | `codex/sync-origin-main-4cfef9d` |
| Estado | checkpoint local versionado; o commit que contém este relatório identifica exatamente o conjunto validado |
| Ambiente de banco | Supabase local isolado em `127.0.0.1:54321` |
| Produção | não acessada e não alterada |

## Resultado dos gates

| Gate | Resultado | Evidência resumida |
| --- | --- | --- |
| `npm audit` | PASS | 0 vulnerabilidades em todas as severidades |
| `npm audit --omit=dev` | PASS | 0 vulnerabilidades na árvore de produção |
| lint | PASS | ESLint sem erros |
| typecheck | PASS | geração de tipos do Next.js e `tsc --noEmit` verdes |
| unitários | PASS | 135 arquivos e 1.161 testes |
| banco | PASS | 29 arquivos e 525 asserções pgTAP, mais quatro ensaios de concorrência |
| E2E integrado | PASS | 419 testes: 196 passaram e 223 foram ignorados por escopo/configuração |
| acessibilidade e teclado | PASS | incluídos no E2E funcional |
| regressão visual | PASS | 8 comparações; quatro baselines regenerados para a fonte variável do HEAD |
| contratos OpenAPI | PASS | 28 rotas verificadas sem drift |
| segurança de dependências | PASS | 47 testes |
| runtime Workers | PASS | 6 testes |
| design system / CSS / purge | PASS | três gates locais verdes |
| Storybook build | PASS | bundle estático gerado; avisos não bloqueantes registrados no log |
| Next.js build | PASS | prerender de 51 páginas estáticas/SSG e rotas dinâmicas geradas |
| Cloudflare/OpenNext build | PASS | `.open-next/worker.js` gerado |

## Defeitos corrigidos durante o gate

1. `service_role` não possuía `EXECUTE` em `rate_limit_increment(text,bigint,integer)`. As Edge Functions caíam para um contador em memória por isolate, sem o rate limit global prometido.
2. `service_role` não possuía `INSERT` em `admin_audit_log`. As mutações concluíam, mas o registro de auditoria falhava por permissão.
3. A proteção de origem do CRM comparava o navegador com a URL interna reconstruída pelo Next. O browser same-origin recebia 403 atrás de host interno diferente. A validação agora usa `NEXT_PUBLIC_APP_URL` validada e continua rejeitando origem externa e Fetch Metadata `same-site`/`cross-site`.

A migration `20261026214500_restore_internal_service_role_grants.sql` concede somente `EXECUTE` na função e `INSERT` na tabela. O novo teste pgTAP verifica as duas permissões. No E2E, a base local recebeu registros reais tanto em `rate_limit_store` quanto em `admin_audit_log`.

## Mudanças de teste justificadas

- Os seletores das jornadas públicas e dos baselines visuais foram escopados a `#main-content` ou ao primeiro elemento equivalente. Isso evita strict-mode falso positivo durante a janela transitória de hidratação sem reduzir a asserção de conteúdo.
- Quatro imagens foram atualizadas após inspeção visual. A diferença decorre da fonte variável incorporada pelo commit base; não houve overflow, perda de conteúdo nem ruptura de layout.

## Limites do veredito

- Os 223 testes ignorados são cenários de Storybook que exigem servidor Storybook dedicado; o build do Storybook passou, mas esses cenários Playwright não foram executados neste gate.
- O runtime das Edge Functions foi iniciado manualmente para o ensaio. A execução passou, mas o comando `npm test` ainda não provisiona esse runtime sozinho.
- O checkout original com trabalho local permanece intocado. O CRM foi reconciliado e validado; outros artefatos locais ainda precisam de triagem seletiva antes do candidato final.
- Este checkpoint é imutável por SHA, mas ainda não é o candidato final enquanto a triagem do checkout antigo não terminar.
- Nenhum push, PR, workflow remoto, deploy, migração remota, envio, publicação ou gasto foi executado.

## Rollback

- Dependências: reverter `package.json` e `package-lock.json` em conjunto e executar `npm ci`.
- Banco: a migration apenas recompõe privilégios mínimos do `service_role`. Se a reversão for exigida, revogar especificamente `EXECUTE` da função e `INSERT` da tabela, ciente de que isso restaura os dois defeitos descritos acima.
- Baselines visuais: reverter as quatro imagens e os seletores no mesmo commit; não aceitar snapshots antigos com a fonte variável atual.

## Próximo gate

Reconciliar o trabalho local remanescente sobre este baseline, repetir os gates afetados e formar o candidato final identificável. A publicação permanece uma decisão humana separada.
