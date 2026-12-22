# LP Raio-X — título de busca e dados do serviço

**Status:** In Review

## História

Como quem procura ajuda com divergências no eSocial, quero reconhecer o serviço já no resultado da busca, para decidir se abro a página.

## Origem

Auditoria de SEO de 22/12/2026. O usuário definiu o título e pediu o serviço nos dados estruturados. Links internos ficam para depois (Consultoria e nova LP de compliance da Dra. Ester Lima).

## Critérios de aceite

1. O título da página é “Raio-X do eSocial | Diagnóstico de divergências no eSocial”.
2. A página publica dados estruturados do tipo `Service`, com a RH Cursos como prestadora, usando apenas informações que a própria LP já apresenta.

## Tarefas

- [x] Implementar.
- [x] Cobrir com teste unitário.
- [ ] Publicar após aprovação do usuário. Aprovado em 22/12/2026.

## File List

- `app/lp/raio-x-do-esocial/page.tsx`
- `src/__tests__/features/public/raio-x-landing-page.test.tsx`
