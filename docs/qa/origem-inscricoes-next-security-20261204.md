# Remediação de Next e triagem de dependências — 04/12/2026

Evidência técnica do @dev para revisão de @qa. Este documento não constitui veredito de publicação nem auditoria completa da aplicação.

## Atualização autorizada

A versão instalada `next@16.4.1` estava afetada por sete avisos relacionados a cache, respostas, cookies e imagens. O [comunicado oficial de novembro](https://nextjs.org/blog/november-2026-security-release) e a [release 16.4.5](https://github.com/vercel/next.js/releases/tag/v16.4.5) identificam a correção na mesma linha de versão. Em 04/12/2026, a consulta aos advisories do npm por `getUpgradeAssessment` confirmou `affected: true` para 16.4.1 e `affected: false` para 16.4.5.

Foi aplicada a menor versão corrigida: `next`, `@next/bundle-analyzer`, `@next/third-parties` e `eslint-config-next` fixados em `16.4.5`. O lock atualiza somente as 14 entradas first-party correspondentes, incluindo `@next/env`, plugin ESLint e binários SWC das plataformas. `@opennextjs/cloudflare@1.20.11` aceita Next `>=16.3.8`; React e demais dependências não foram alterados.

Evidências da sessão:

- `/tmp/rh-cursos-atribuicao-next-security-assessment.json`: consulta ao endpoint oficial `https://registry.npmjs.org/-/npm/v1/security/advisories/bulk` pelo código da ferramenta Next, somente leitura.
- `/tmp/rh-cursos-atribuicao-audit-before.json` e `/tmp/rh-cursos-atribuicao-audit-after.json`: npm audit antes/depois.
- `npm ls next @next/bundle-analyzer @next/third-parties @next/env @next/eslint-plugin-next eslint-config-next --depth=1`: dependências alinhadas, sem erro de peer.
- `npm run test:dependencies`: 47 testes aprovados após a atualização, incluindo patches de braces, minificação OpenNext e preview props do Next 16.4.

## Alertas que permanecem no inventário

O audit passou de 33 para 32 entradas: antes 28 moderadas, 4 altas e 1 crítica; depois 27 moderadas, 4 altas e 1 crítica. `next` deixou de constar; os demais alertas já existiam no lock anterior. Nenhum foi ocultado, excluído da consulta ou removido por troca artificial de metadados.

| Dependência / aviso | Condição e uso verificados | Conclusão limitada ao release |
|---|---|---|
| `cross-spawn@7.0.6`, [GHSA-ghv9-86vm-4v8m](https://github.com/moxystudio/node-cross-spawn/security/advisories/GHSA-ghv9-86vm-4v8m) e GHSA-m6qr-m48x-3xhh | Os ataques descritos dependem de argumentos interpretados por `cmd.exe`/batch no Windows. O pacote chega por ferramentas como ESLint e patch-package; não há import na aplicação. Os workflows de CI/publicação usam Ubuntu; a sessão local usa macOS. | Versão continua sinalizada; a condição Windows não integra os ambientes verificados deste release. Nenhuma execução Windows foi ensaiada. |
| `dompurify@3.4.17`, [GHSA-hrxw-jjj6-2g2j](https://github.com/cure53/DOMPurify/security/advisories/GHSA-hrxw-jjj6-2g2j) e GHSA-qm7q-q8h9-jg8q | Os avisos tratam de `SAFE_FOR_TEMPLATES: true` e posterior compilação do DOM por um motor de templates. `src/lib/security/sanitize.ts` configura somente `USE_PROFILES: { html: true }`; o default instalado de `SAFE_FOR_TEMPLATES` é `false`. Não existe configuração que o habilite em `src`/`app`. | Condição específica dos avisos ausente no uso observado. Não equivale a afirmar que toda sanitização foi auditada nem que o pacote está atualizado. |
| `ws`, refletido também em `miniflare`/`wrangler`, [GHSA-37g9-w4hg-h9qr](https://github.com/websockets/ws/security/advisories/GHSA-37g9-w4hg-h9qr) | Cópias instaladas: `node_modules/ws@8.22.0`, `node_modules/miniflare/node_modules/ws@8.21.0`, `node_modules/lighthouse/node_modules/ws@7.5.13` e `node_modules/webpack-bundle-analyzer/node_modules/ws@7.5.11`. Os consumidores são happy-dom, Lighthouse, Miniflare, Puppeteer, Storybook e webpack-bundle-analyzer. A falha exige um peer que inunde Ping enquanto bloqueia leitura. Não há import do pacote `ws` em `src`/`app`; subscriptions do app-store são restritas ao browser. | Risco de ferramentas/development no inventário; nenhum caminho do formulário/Worker de produção para essas cópias foi identificado. Não prova segurança de servidores de desenvolvimento expostos. |

As 27 entradas moderadas incluem cadeias de glob/minimatch, minificação, lint e ferramentas de proxy/FTP. Este release não promove atualização geral dessas ferramentas nem declara todos esses avisos resolvidos. O contrato de patches existente em `patches/README.md` foi preservado e sua suíte executável passou; isso não transforma todo o inventário em mitigado.

## Agenda

As duas falhas anteriores resultavam de fixtures com turmas em novembro/2026 avaliadas depois desse período. O `beforeEach` de `src/__tests__/views/public/agenda.test.tsx` fixa o relógio em `2026-11-01T12:00:00.000Z`; os três testes passaram. Nenhum código runtime da Agenda foi modificado.

## Handoff

Snapshot de código/dependências estável enviado a Orion e @qa. Lint, tipos, suíte completa, build, browser e integração são revalidados pelos responsáveis após a mudança. Integração à main e publicação foram autorizadas pelo usuário e cabem a @devops; este documento não registra essas ações como realizadas.
