# Story: Implantar correções prioritárias de SEO e mensuração

## Status

Done no escopo local — configuração e validação em GA4, Search Console, perfil Google e produção permanecem gates externos formalmente diferidos

## Story

Como pessoa que procura os cursos da RH Cursos,
quero encontrar as páginas atuais, com conteúdo compreensível e caminhos de inscrição mensurados,
para acessar a oferta certa e para que a equipe acompanhe contatos e compras reais.

## Acceptance Criteria

- [x] URLs legadas com equivalente comprovado redirecionam em um salto para a página canônica.
- [x] O funil envia um único evento GA4 recomendado para lead confirmado e início efetivo de checkout.
- [x] Cursos publicados incluem breadcrumb estruturado coerente com a navegação visível.
- [x] `llms.txt` traz NAP padronizado e links públicos prioritários.
- [x] Os testes direcionados, lint e typecheck passam.

## Tasks / Subtasks

- [x] Aplicar redirecionamentos legados confirmados e testes de contrato.
- [x] Migrar a nomenclatura dos eventos de lead e checkout sem duplicar disparos.
- [x] Adicionar breadcrumb JSON-LD a cursos e testar o builder.
- [x] Atualizar `llms.txt`.
- [x] Validar a entrega e registrar os limites de configuração externa.

## Dev Agent Record

### Agent Model Used

GPT-5

### Debug Log References

- Auditoria registrada em `audit-seo-2026-10-01/`.

### Completion Notes List

- Adicionados 301 exatos para o curso legado de Departamento Pessoal e para a turma legada de validação do eSocial S-1.3; destinos existem no sitemap publicado.
- Formulários de contato e atendimento rápido agora enviam `generate_lead`; a abertura confirmada do checkout da LP envia `begin_checkout`. Cada ação gera um único evento.
- Metadados estáveis foram aplicados aos 15 cursos publicados, e cada página de curso passou a publicar `BreadcrumbList` com URLs canônicas.
- A remoção do `Suspense` global de fallback vazio devolve H1 e conteúdo de curso ao HTML inicial. A rota local, com baseline público, respondeu 200 e continha o H1 antes de JavaScript.
- A paleta de comandos é carregada sob demanda, reduzindo JavaScript inicial em páginas públicas.
- O perfil do Google, a marcação dos eventos como principais no GA4, a validação no Search Console e a publicação em produção dependem da implantação do código e dos painéis externos; não foram alterados nesta etapa.

### File List

- `docs/stories/2026-10-01-implantacao-seo-mensuracao.md`
- `middleware.ts`
- `app/cursos/[slug]/page.tsx`
- `public/llms.txt`
- `src/components/next-page-shell.tsx`
- `src/components/page-clients/course-detail-client.tsx`
- `src/features/public-shell/public-layout.tsx`
- `src/features/public-shell/components/whatsapp-support.tsx`
- `src/features/public/landing-pages/departamento-pessoal-do-zero/department-personnel-zero-checkout.tsx`
- `src/lib/analytics.ts`
- `src/lib/seo.ts`
- `src/views/public/Contact.tsx`
- `src/views/public/CourseDetail.tsx`
- `src/__tests__/middleware-legacy-redirects.test.ts`
- `src/__tests__/lib/analytics.test.ts`
- `src/__tests__/lib/seo.test.ts`
- `src/__tests__/views/public/contact.test.tsx`
- `src/__tests__/views/public/course-detail.test.tsx`
- `src/__tests__/components/lead-dialog-consumers.test.tsx`

### Change Log

| Data | Alteração |
| --- | --- |
| 2026-10-01 | Story criada a partir da auditoria de SEO e mensuração. |
| 2026-10-01 | Correções de SEO e mensuração implementadas e validadas localmente. |
