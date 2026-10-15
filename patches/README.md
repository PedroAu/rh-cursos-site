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

## OpenNext Cloudflare 1.20.11 — preview props do Next 16.4

O mesmo patch do adaptador inclui `preview-props.json` no conjunto de arquivos
inseridos no loader de manifests. Next 16.4 exige esse arquivo em
`NextNodeServer.getPreviewProps()`. O arquivo é gerado/copiado pelo build, mas
[upstream](https://github.com/opennextjs/opennextjs-cloudflare/blob/main/packages/cloudflare/src/cli/build/patches/plugins/load-manifest.ts)
ainda não o inclui no glob do loader, resultando em HTTP 500 ao inicializar o
servidor no workerd.

O patch preserva os valores reais do arquivo do build, inclusive propriedades
de preview; não introduz leitura de filesystem em runtime nem fallback vazio
para um arquivo obrigatório. Os testes executam o callback e a transformação
AST do plugin instalado com um arquivo sintético e verificam os valores
inseridos, além da rejeição quando o arquivo obrigatório está ausente. O build
Worker e o dry-run de tamanho passam; o reteste HTTP no workerd é uma validação
separada necessária antes de aprovar o runtime.

O alias temporário de Sharp foi retirado após corrigir o harness: node_modules
precisa estar dentro do root do build para os traces incluírem NextServer e
receberem os patches oficiais completos. Uma cópia APFS com empacotamento
sem esse alias passou; não há seção customizada de Sharp no patch final.
