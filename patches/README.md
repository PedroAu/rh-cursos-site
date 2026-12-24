# Patches de dependências

## braces 3.0.3 — GHSA-vfj7-8cjw-p6xm / CVE-2026-93687

Em 13/10/2026, `braces` não possui versão corrigida publicada no npm. A correção
local preserva o nome e a versão 3.0.3; `npm audit` continua indicando o aviso e
seus pacotes dependentes. Isso é uma mitigação local verificável, não uma versão
oficial corrigida nem um audit limpo.

`braces+3.0.3.patch` contém somente as mudanças `lib/*` da proposta upstream
[PR 72](https://github.com/micromatch/braces/pull/72), commit
[`28d440b5dd449dbf1fe6f3506cf94ecca4d02660`](https://github.com/FSDevelop/braces/commit/28d440b5dd449dbf1fe6f3506cf94ecca4d02660).
A PR foi encerrada sem merge. A proposta limita a 100 a profundidade de chaves
**e parênteses** na leitura, protege `compile`, `expand` e `stringify` para ASTs
fornecidas diretamente e rejeita ciclos nas cadeias de pais usadas por `expand`.
O chamador só pode reduzir esse limite, nunca aumentá-lo.

`npm ci` aplica o patch via `postinstall` com `patch-package --error-on-fail`.
Uma instalação com scripts desabilitados não está protegida até executar
`npm run postinstall`. `npm run test:dependencies` verifica a cópia instalada,
os payloads originais, ASTs/ciclos, limites e compatibilidade de glob/minificação.

Retirar o patch quando houver release oficial corrigida, atualizar os consumidores
e repetir a suíte e o audit. Não remover o aviso alterando artificialmente
versão/nome ou excluindo escopos da auditoria.

## OpenNext AWS

O patch histórico de `@opennextjs/aws@4.1.0` alterava imports para uma versão
major forçada de `@node-minify`. Ele foi removido ao atualizar OpenNext AWS para
4.1.10: as versões 9 oficiais do adaptador foram restauradas e o `glob` foi
atualizado para 13.0.6 por override global. O teste de
minificação verifica a API utilizada pelo adaptador atualizado.

## OpenNext Cloudflare — preview props do Next 16.4

O patch local de `@opennextjs/cloudflare@1.20.11`, que incluía
`preview-props.json` no loader de manifests, foi removido ao atualizar o
adaptador para 1.21.2: a versão oficial já inclui `server/preview-props.json`.
Os testes `Workers Next 16.4` de `vendor/dependency-security.test.cjs` continuam
executando o plugin instalado para detectar uma regressão upstream.
