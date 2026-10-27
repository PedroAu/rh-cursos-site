# Correções de confiabilidade da administração

## Status

Done

## Objetivo

Eliminar o erro de limite de recursos no painel administrativo e corrigir a operação de turmas e pré-inscrições.

## Critérios de aceite

- [x] Páginas administrativas não carregam conteúdo completo do blog nem todas as inscrições quando esses dados não são necessários.
- [x] Turmas vencidas passam a Encerrada após a data final, sem reabrir em atualizações de vagas, e o painel calcula esse estado antes da próxima reconciliação.
- [x] O detalhe de uma turma mostra as suas inscrições, com paginação e estados de carregamento, vazio e falha.
- [x] Só pré-inscrições pendentes, sem pagamento ou certificado, podem ser excluídas; as demais recebem uma mensagem específica e preservam o histórico.
- [x] Cobertura de testes automatizados para regras de status, detalhe de turma e RPCs de banco.

## Validação

- [x] `npm run lint`
- [x] `npm run typecheck`
- [x] `npm run test:db`
- [x] `npm run build:workers` com as variáveis públicas de placeholder do CI
- [x] Revisão de segurança das mutações administrativas

## Arquivos alterados

- `app/admin/layout.tsx`
- `package.json`
- `package-lock.json`
- `src/lib/app-store.tsx`
- `src/lib/enrollment-class-resolution.ts`
- `src/lib/admin-resource-configs.tsx`
- `src/views/admin/AdminResourcePage.tsx`
- `supabase/functions/admin-resources/index.ts`
- `supabase/migrations/20261001150000_close_expired_classes.sql`
- `supabase/migrations/20261001151000_safe_pre_enrollment_deletion.sql`
- `src/__tests__/lib/training-class-operational-status.test.ts`
- `src/__tests__/views/admin-class-enrollments.test.tsx`
- `src/__tests__/lib/app-store.test.ts`
- `supabase/tests/database/close-expired-classes.test.sql`
- `supabase/tests/database/safe-pre-enrollment-deletion.test.sql`
