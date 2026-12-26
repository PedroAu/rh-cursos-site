# Páginas de curso — conteúdo no HTML do servidor

**Status:** In Review

## História

Como quem procura um curso na busca, quero que a página do curso chegue com título e texto, para que os buscadores a entendam mesmo sem executar JavaScript.

## Origem

Auditoria de SEO de 22/12/2026: as páginas `/cursos/[slug]/` chegavam sem H1 e sem texto no HTML. A causa era o `useSearchParams` de `next/navigation` numa rota estática/ISR, sob um `Suspense` sem conteúdo alternativo.

## Critérios de aceite

1. O HTML do servidor traz o H1, a descrição, os aprendizados e o conteúdo programático do curso.
2. `?classId=` continua selecionando a turma, e a escolha da pessoa prevalece sobre a da URL.
3. A origem da campanha continua chegando à pré-inscrição, e `?checkout=1` redireciona uma única vez.
4. A rota continua estática/ISR.

## Tarefas

- [x] Implementar.
- [x] Cobrir com testes unitários.
- [x] Comparar com o `main` em build de produção (o build do Playwright torna a rota dinâmica e não reproduz a falha).
- [ ] Publicar após aprovação do usuário.

## File List

- `app/cursos/[slug]/page.tsx`
- `src/components/page-clients/course-detail-client.tsx`
- `src/views/public/CourseDetail.tsx`
- `src/__tests__/app/course-page-ssr.test.tsx`
- `src/__tests__/lib/cloudflare-cache-contract.test.ts`
- `src/__tests__/views/public/course-detail-query-sync.test.tsx`
