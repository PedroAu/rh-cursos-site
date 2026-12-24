# Formação em RH: Departamento Pessoal — página, turmas e catálogo de 2027

**Status:** In Review

## História

Como quem quer começar em Departamento Pessoal, quero ver o curso com nome, formato, preço e datas corretos, para escolher uma turma e falar com a RH Cursos.

## Origem

Página aprovada pelo usuário em 22/12/2026. Em 24/12/2026 o usuário pediu para fechar os formulários, ajustar o catálogo e limitar a garantia às turmas online.

## Critérios de aceite

1. A página de vendas mostra as 12 turmas de 2027, com filtro por modalidade e opção de ver todas.
2. Cada turma abre o WhatsApp com a data na mensagem.
3. `/lp/departamento-pessoal-do-zero/checkout` e `/cursos/departamento-pessoal-do-zero/checkout` levam às turmas. A API de cobrança responde 410. O webhook continua ativo para cobranças já criadas.
4. O catálogo usa o nome novo, o programa aprovado e as turmas de 2027 como “Em breve”. A turma gravada é encerrada, com as inscrições preservadas.
5. A garantia de 7 dias aparece só para as turmas online.

## Tarefas

- [x] Implementar página, redirecionamentos, catálogo e migration.
- [x] Cobrir com testes.
- [ ] Confirmar o limite de vagas do online (a migration mantém 200, valor da turma anterior).
- [ ] Publicar após aprovação do usuário: banco e site, nessa ordem.

## File List

- `app/lp/departamento-pessoal-do-zero/page.tsx` e `checkout/page.tsx`
- `app/cursos/[slug]/checkout/page.tsx`
- `app/api/payments/asaas/checkout/route.ts`
- `src/features/public/landing-pages/departamento-pessoal-do-zero/*`
- `src/lib/course-campaigns.ts`, `src/lib/seo.ts`, `src/lib/payments/asaas/contracts.ts`
- `src/views/public/CourseDetail.tsx`, `Courses.tsx`, `Agenda.tsx`
- `supabase/migrations/20261224120000_formacao_rh_dp_catalogo_2027.sql`
