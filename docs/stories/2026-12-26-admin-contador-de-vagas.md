# Admin — contador de vagas da turma

**Status:** In Review

## História

Como quem administra as turmas, quero corrigir horário, local ou preço sem mexer nas vagas ocupadas, para não desfazer reservas feitas pelo site enquanto a tela estava aberta.

## Origem

O formulário da turma reenviava o número de vagas carregado na tela, mesmo quando só outro campo mudava. Se houvesse reservas nesse intervalo, o contador voltava ao valor antigo e a turma podia vender vagas a mais.

## Critérios de aceite

1. Editar outro campo mantém `vagas_preenchidas` como está no banco.
2. Alterar o contador no formulário grava o número digitado; limpar o campo numa edição não altera nada.
3. Turma nova começa com o número digitado, ou com zero.
4. Depois de salvar, a tela mostra o número gravado.
5. Publicar o site antes da Edge Function não zera o contador.
6. Um total menor que as vagas ocupadas é recusado com uma mensagem que explica o motivo.

## Tarefas

- [x] Implementar no formulário, na store e na função `admin-resources`.
- [x] Cobrir com testes unitários do formulário e da função.
- [x] Conferir no Postgres que o upsert sem o contador mantém o número e o status da turma.
- [x] Escrever o E2E de edição com reservas feitas depois que a tela abriu.
- [ ] Publicar após aprovação do usuário (escopo completo, por causa da Edge Function).

## File List

- `src/lib/admin-resource-configs.tsx`
- `src/lib/app-store.tsx`
- `supabase/functions/_shared/admin-mappers.ts`
- `supabase/functions/admin-resources/index.ts`
- `src/__tests__/lib/app-store.test.ts`
- `src/__tests__/supabase/admin-class-seats.test.ts`
- `tests/admin-crud.spec.ts`
