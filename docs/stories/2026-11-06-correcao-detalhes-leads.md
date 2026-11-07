# Correção: informações completas nos detalhes de leads

Status: InProgress

## Solicitação e critérios de aceite

Ao visualizar um lead, apresentar os dados preenchidos nos formulários que foram persistidos, incluindo mensagem e informações de treinamento, sem alterar a lista resumida ou outros recursos. Campos ausentes devem ser identificados e textos longos devem permanecer legíveis.

## Tarefas

- [x] Ajustar a visualização de detalhes de leads.
- [x] Verificar a leitura e cobrir os campos exibidos com teste de regressão.

## Arquivos

- `src/views/admin/AdminResourcePage.tsx`
- `src/__tests__/views/admin-resource-instructors-leads.test.tsx`
- `docs/stories/2026-11-06-correcao-detalhes-leads.md`

## Validação

Na branch baseada em `origin/main`, lint, typecheck, build e 1.378 testes unitários passaram. A revisão CodeRabbit não apontou problemas críticos e trouxe três sugestões. Na suíte completa, 132 testes passaram e duas rotas administrativas falharam por respostas HTTP 429 durante o smoke crawl; a execução foi interrompida e não representa aprovação integral. Push pendente do gate de qualidade.
