# Correção: informações completas nos detalhes de leads

Status: Ready for Review

## Solicitação e critérios de aceite

Ao visualizar um lead, apresentar os dados preenchidos nos formulários que foram persistidos, incluindo mensagem e informações de treinamento, sem alterar a lista resumida ou outros recursos. Campos ausentes devem ser identificados e textos longos devem permanecer legíveis.

## Tarefas

- [x] Ajustar a visualização de detalhes de leads.
- [x] Verificar a leitura e cobrir os campos exibidos com teste de regressão.

## Arquivos

- `src/views/admin/AdminResourcePage.tsx`
- `src/__tests__/views/admin-resource-instructors-leads.test.tsx`
- `tests/smoke-crawl.spec.ts`
- `docs/stories/2026-11-06-correcao-detalhes-leads.md`

## Validação

Lint, typecheck, build e 1.378 testes unitários passaram. A suíte completa passou com 199 testes aprovados e 223 pulados. O smoke administrativo aguarda a janela do limitador compartilhado por IP expirar antes de iniciar, evitando contaminação por chamadas anteriores ao token de realtime; o limite de produção permanece inalterado.
