# Story: Fábrica de conteúdo para o blog da RH Cursos

## Status

Done — implementação e validação locais; publicação continua sujeita a revisão humana

## Story

**Como** responsável pelo marketing da RH Cursos,
**quero** uma operação editorial ligada aos cursos prioritários,
**para que** o blog atraia profissionais de órgãos públicos e os encaminhe para a pré-inscrição adequada.

## Critérios de aceite

- [x] A operação editorial possui calendário com 12 pautas iniciais distribuídas entre eSocial, folha de pagamento e departamento pessoal, mais a primeira rodada semanal de duas pautas.
- [x] Cada pauta aponta para um dos três cursos prioritários e define objetivo, etapa da jornada e CTA.
- [x] As pautas existem como rascunhos na tabela `post_blog`, sem aparecer no blog público.
- [x] O blog expõe as categorias eSocial, Folha de Pagamento e Departamento Pessoal na busca e no administrativo.
- [x] O README da fábrica contém a instrução durável para produzir dois novos rascunhos com fontes oficiais e sem publicação automática. A ativação de automação agendada não faz parte deste candidato.

## Tasks / Subtasks

- [x] Criar calendário editorial e regras de qualidade.
- [x] Criar migration idempotente com os 12 rascunhos iniciais.
- [x] Atualizar a taxonomia do blog público e administrativo.
- [x] Cobrir a categoria nova com teste e executar os checks aplicáveis.
- [x] Aprofundar os 12 rascunhos com SEO, FAQ, fontes primárias e CTAs contextuais.

## Dev Notes

- O escopo cria rascunhos; publicação exige revisão editorial e técnica, especialmente para conteúdo que trate de eSocial, obrigações acessórias ou legislação.
- Cursos vinculados: `course-2026-esocial-s13-publico`, `course-2026-auditoria-folha` e `course-2026-dp-completo-publica`.

## Dev Agent Record

### Agent Model Used

GPT-5

### File List

- `docs/content-factory/README.md`
- `docs/content-factory/calendar.md`
- `docs/content-factory/triagem-inicial.md`
- `supabase/migrations/20260909090000_seed_content_factory_drafts.sql`
- `supabase/migrations/20260915110000_deepen_remaining_content_factory_drafts.sql`
- `supabase/migrations/20260921100000_add_weekly_content_factory_drafts.sql`
- `docs/content-factory/seo-briefs.md`
- `src/types/index.ts`
- `src/views/public/Blog.tsx`
- `src/lib/admin-resource-configs.tsx`
- `src/lib/supabase/mappers.ts`
- `src/__tests__/views/public/blog.test.tsx`
- `src/__tests__/lib/admin-resource-configs.test.ts`
- `supabase/tests/database/content-factory-blog.test.sql`

### Completion Notes List

- Calendário editorial criado com 12 pautas e CTAs ligados aos três cursos prioritários.
- Migration idempotente prepara os 12 artigos em `Rascunho`; a policy pública continua expondo somente `Publicado`.
- O blog e o administrativo passam a oferecer a categoria `Folha de Pagamento`.
- O README preserva a instrução editorial durável para produzir dois novos rascunhos por rodada e nunca publicar automaticamente; nenhuma automação foi criada, ativada ou modificada nesta reconciliação.
- Os 12 rascunhos iniciais foram registrados como triados no histórico editorial; futuras rodadas continuam condicionadas à mesma revisão antes de qualquer salvamento ou publicação.
- A migration passou a tolerar catálogos locais que ainda não contenham os três cursos prioritários: mantém o vínculo quando o curso existe e deixa o campo disponível para vinculação administrativa quando não existe.
- No candidato reconciliado de 26/10, `npm run test:db` aplicou as migrations em banco isolado e passou em 30 arquivos, 538 asserções pgTAP e três cenários concorrentes; o contrato específico confirma 14 rascunhos, distribuídos entre eSocial, Folha de Pagamento e Departamento Pessoal.
- Os gates anteriores de aplicação, build e navegador permanecem registrados nos seus commits; esta rodada alterou somente documentação, migration e contrato de banco.
- Nenhum endpoint, credencial ou banco de produção foi acessado ou alterado durante esta validação. A migration de 21/09 não foi aplicada remotamente.
- Os 12 rascunhos receberam estrutura Markdown, SEO title, meta description, resposta direta, procedimento, FAQ, fontes oficiais e CTA relacionado. As atualizações só atingem itens no status `Rascunho`.
- Os registros históricos de falha de infraestrutura de 15/09 foram superados pelo gate isolado verde de 26/10; isso não autoriza publicação dos rascunhos nem aplicação remota da migration.

### Change Log

| Data | Alteração |
| --- | --- |
| 2026-09-09 | Story criada a partir da solicitação de construir a fábrica de conteúdo para os três cursos prioritários. |
| 2026-09-09 | Rascunhos revisados com a skill de triagem e automação atualizada para tornar a revisão obrigatória. |
| 2026-09-10 | Migration tornada segura para catálogos sem os cursos prioritários; cobertura de banco, filtros públicos e taxonomia administrativa adicionada; story movida para revisão. |
| 2026-09-15 | Rascunhos aprofundados conforme briefing de SEO e autoridade; validações de aplicação registradas. |
| 2026-09-15 | Os 12 rascunhos foram aprofundados localmente; qualquer aplicação remota continua dependente de autorização e evidência próprias. |
| 2026-10-26 | Duas pautas semanais e seu contrato de banco foram reconciliados; suíte local passou com 14 rascunhos e nenhuma publicação ou migration remota. |
