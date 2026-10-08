# Rollback local da fundação RH UI v3

**Versão:** `rh-identidade-g1-2026-10-08-v1`
**Escopo:** somente apresentação; nenhuma operação de dados, API, schema, RBAC/RLS ou deploy
**Estado:** mecanismo e restauração do candidato ensaiados localmente; release não executada

A identidade v3 é opt-in. O baseline permanece em `:root`, e os valores novos só atuam em `[data-rh-ui="v3"]` ou no host único `.rh-ui-v3-toaster` quando a rota pertence à allowlist autorizada.

## Retirada por superfície

1. Público: retirar `RhUiScope` de `src/features/public-shell/public-layout.tsx`.
2. Login/recuperação/confirmação: retirar `RhUiScope` do `BarePageShell` em `src/components/next-page-shell.tsx`.
3. Admin/aluno/instrutor: retirar `RhUiScope` de `src/features/admin-shell/dashboard-shell.tsx`.
4. Toaster: remover da allowlist em `src/components/ui/toaster.tsx` somente a rota que deve voltar ao baseline.

Com o provider ausente, `RhUiPortal` passa `container={undefined}` e Radix volta ao portal padrão em `document.body`. O Toaster continua único. Não remover os aliases legados nem trocar o root para executar rollback.

## Ensaio local

O teste `src/__tests__/components/rh-ui-foundation.test.tsx` comprova wrapper/host no modo v3, enquanto as suites existentes de Dialog e drawer continuam renderizando sem provider e exercitam o fallback legado. `toaster-theme-scope.test.tsx` prova que rotas desconhecidas e os cinco caminhos protegidos não recebem a classe v3.

Executar:

```bash
npx vitest run --no-file-parallelism --maxWorkers=1 \
  src/__tests__/components/rh-ui-foundation.test.tsx \
  src/__tests__/components/toaster-theme-scope.test.tsx \
  src/__tests__/components/dialog-focus.test.tsx \
  src/__tests__/features/admin-shell/admin-mobile-navigation.test.tsx
```

Aceite do rollback: os controles continuam operáveis, o portal usa o fallback legado, nenhuma rota/guard muda e `git diff --check`, `npm run typecheck` e `npm run validate-design-system` passam. A campanha protegida não é aberta, renderizada ou capturada para esse ensaio.

## Resultado integrado de 08/10/2026

- A retirada local de `data-rh-ui="v3"` na Home preservou o conteúdo principal e restaurou `--tk-brand` de `#115d82` para `#0c6a83`, `--tk-ink` de `#052c41` para `#222525` e Open Sans para Inter.
- A árvore `.next` do candidato foi arquivada, extraída em outro diretório e reproduziu o mesmo digest agregado para seus 670 arquivos.
- O artefato restaurado respondeu HTTP 200 em `/`, `/cursos` e `/login`.
- O ensaio não alterou dados, APIs, schemas nem os prefixos protegidos.

A evidência completa, os hashes e a limitação de não haver um artefato anterior de produção disponível estão em [`epic22-readiness-local.md`](../qa/epic22-readiness-local.md). O rollback de release continua condicionado a G4 e ao artefato estável anterior identificado.
