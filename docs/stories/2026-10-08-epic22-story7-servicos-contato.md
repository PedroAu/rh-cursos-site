---
status: Ready for Review
epic: 22
story: "22.7"
title: "Serviços e contato na identidade RH"
---

# Story 22.7 — Serviços e contato na identidade RH

## Status

**Ready for Review — implementação e G2 concluídos localmente; publicação não executada.**

## Executor Assignment

```yaml
executor: "@dev"
quality_gate: "@qa"
quality_gate_tools:
  - testes dos formulários e modal de orçamento
  - revisão de consentimento, foco, erro e sucesso real
  - lint, typecheck, unit, E2E e build
```

**Apoio:** `@ux-design-expert` para composição/formulários e `@architect` para contratos de lead sem mudança de API.

## Story

**Como** organização ou profissional que precisa de orientação,
**quero** conhecer os serviços e enviar uma solicitação em páginas coerentes com a marca,
**para** iniciar atendimento preservando meu contexto, consentimento e dados quando houver erro.

## Contexto e valor

Esta story cobre `/in-company`, `/consultoria`, `/falar-com-especialista` e `/contato`, além do modal de orçamento compartilhado. O redesign unifica apresentação, mas mantém origem, tema/interesse, campos, validação e resposta real de cada fluxo. Mensagem visual não pode declarar sucesso antes do backend/store atual confirmar o registro.

## Dependências e fontes

- **Bloqueante:** Story 22.3 concluída.
- Contratos das quatro rotas, modal e V1/V2/V6: [`docs/design-system/matriz-superficies-identidade-rh.md`](../design-system/matriz-superficies-identidade-rh.md).
- Controle → contrato e ilustração institucional: [`docs/design-system/decisoes-e-equivalencia-identidade-rh.md`](../design-system/decisoes-e-equivalencia-identidade-rh.md).
- Formulários, feedback e a11y: [`docs/design-system/DESIGN.md`](../design-system/DESIGN.md).
- Gates de dados/integração: [`docs/architecture/plano-implementacao-identidade-rh-2026-10.md`](../architecture/plano-implementacao-identidade-rh-2026-10.md).

## Acceptance Criteria

1. **Quatro jornadas preservadas**
   - In Company, Consultoria, Especialista e Contato mantêm proposta, CTA, campos e destino/origem reais.
   - Tema, curso/interesse e contexto recebidos por rota/query/modal sobrevivem ao envio e aos eventos existentes.
   - Contatos, endereços e claims comerciais vêm das fontes atuais; nenhum dado do protótipo entra como fato.

2. **Formulários e validação equivalentes**
   - Labels, obrigatoriedade, formatos, consentimento e mensagens atuais são mantidos; erro associa ao campo e leva foco ao primeiro inválido quando apropriado.
   - Valores digitados permanecem após falha; loading bloqueia reenvio/double submit sem apagar o formulário.
   - Sucesso só aparece após resposta real positiva; falha de rede/API apresenta ação de retry e não dispara analytics de conversão.

3. **Modal de orçamento íntegro**
   - Abre com o contexto do curso quando fornecido, funciona sem curso quando o contrato permite e preserva todos os campos existentes.
   - Radix mantém portal v3, foco preso, Escape, fechamento, confirmação de descarte quando aplicável e restauração ao gatilho.
   - Nenhum modal demonstrativo paralelo é criado.

4. **Identidade, conteúdo e mídia**
   - Páginas e modal usam shell/primitivas/tokens v3, com hierarquia e padrões consistentes.
   - A imagem aprovada só é usada como ilustração identificada; não representa cliente, equipe, turma ou caso real.
   - Testimonials/números/logos somente aparecem quando já possuem fonte autorizada.

5. **A11y, privacidade e responsividade**
   - Formulários operam por teclado, têm autocomplete/tipos adequados, foco visível, live regions sem duplicidade e consentimento compreensível.
   - 375/768/1440 px e zoom 200% preservam campos, mensagens e CTA sem overflow; reduced motion e Axe A/AA passam.
   - Dados pessoais não aparecem em logs, fixtures visuais, screenshots ou mensagens de erro.

6. **SEO, qualidade e limites**
   - Metadata/canonical/SSR e analytics/consentimento existentes das quatro rotas são preservados.
   - Units e `quote-modal.e2e`/jornadas allowlisted cobrem sucesso real, falha, validação, contexto e foco.
   - Não há mudança de API, schema, RLS, origem de lead ou publicação; escrita E2E usa somente ambiente isolado aprovado.
   - Os prefixos protegidos da LP não são lidos, alterados, testados ou capturados.

## Tasks / Subtasks

- [x] **1. Inventariar fluxos e contratos** (AC: 1, 2, 6)
  - [x] Mapear campos, origem, tema, consentimento, endpoint/store, analytics e mensagens por superfície.
  - [x] Registrar casos de sucesso, validação, rede/API e double submit.
- [x] **2. Implementar páginas de serviço v3** (AC: 1, 4, 5)
  - [x] Aplicar shell/padrões aprovados sem alterar copy factual ou contrato.
  - [x] Tratar ilustração, conteúdo extremo e estados responsivos.
- [x] **3. Adaptar formulários e modal** (AC: 2, 3, 5)
  - [x] Preservar controlled state, validação, consentimento, loading, erro, retry e sucesso real.
  - [x] Verificar portal, foco, Escape, descarte e restauração do modal.
- [x] **4. Executar G2** (AC: 5, 6)
  - [x] Rodar units, E2E allowlisted com ambiente seguro, Axe e revisão visual.
  - [x] Conferir SEO/analytics, build, budgets e File List protegido.

## Dev Notes

### Regras técnicas extraídas das fontes

- Reusar formulários/serviços existentes; não consolidar origens distintas em um enum ou endpoint novo nesta story.
- Feedback usa Sonner único de 22.1 e mensagens inline acessíveis; toast não substitui erro associado a campo.
- `quote-modal.tsx` mantém API pública e contexto do curso.
- Analytics de lead só ocorre após sucesso real conforme o fluxo atual.

### Project Structure Notes

- Entrypoints App Router continuam finos; apresentação vive em `src/features/public/{in-company,specialist,contact}` e views reais associadas.
- Consultoria/especialista podem compartilhar feature, mas os destinos e origens continuam distintos.

## Testing

1. **Unitário:** campos/validação, origem/tema, persistência de entrada após erro, success/error e consentimento.
2. **E2E seguro:** modal/páginas, foco/Escape, double submit, erro/retry e resposta real em ambiente isolado.
3. **A11y/privacidade:** labels, error association, live region, teclado, Axe e ausência de PII em evidência.
4. **Visual/responsivo:** quatro rotas + modal em 375/768/1440 e zoom 200%.
5. **Gates:** DS, lint, typecheck, unit, build, CSS/bundle e metadata aplicável.

## 🤖 CodeRabbit Integration

> **CodeRabbit Integration**: Disabled
>
> A validação será feita por QA, UX e gates locais porque a integração não está habilitada.

## File List inicial

### Criado nesta preparação

- `docs/stories/2026-10-08-epic22-story7-servicos-contato.md`

### Alvos previstos para a implementação da story

- `app/in-company/page.tsx`, `app/consultoria/page.tsx`, `app/falar-com-especialista/page.tsx`, `app/contato/page.tsx`
- `src/features/public/in-company/in-company-page.tsx`
- `src/features/public/specialist/specialist-page.tsx`
- `src/features/public/contact/contact-page.tsx`
- Implementações reais correspondentes em `src/views/public/`, quando consumidas
- `src/components/in-company/quote-modal.tsx` e story
- Units de contato/leads e `tests/quote-modal.e2e.spec.ts`/jornadas allowlisted

### Fora do File List e proibido

- Prefixos protegidos da LP; APIs/schema/RLS; outras páginas; dados/fixtures de produção; release.

## Definition of Done

- [x] Story 22.3 concluída.
- [x] AC1–AC6 evidenciados no mesmo SHA.
- [x] Quatro origens/contextos e campos preservados.
- [x] Erro mantém dados; sucesso depende de resposta real; double submit coberto.
- [x] Modal, a11y, responsividade, SEO/analytics e privacidade aprovados.
- [x] File List final sem LP protegida.

## Dev Agent Record

### Agent Model Used

GPT-6 (Codex)

### Debug Log References

- `npm run typecheck:epic22` — PASS.
- Suíte unitária/coverage allowlisted — 111 arquivos, 981 testes PASS.
- `npm run test:db` — 16 arquivos, 196 testes PASS no Supabase local isolado.
- Build de produção com webpack — PASS, 42 páginas; CSS 20,4/30 KiB gzip; JS 877,6/1000 KiB, maior chunk 138,5/175 KiB.
- E2E final allowlisted — 40/40 PASS.
- Storybook integrado final — build PASS e 222/222 cenários PASS, com Axe, overflow, teclado/foco e reflow equivalente a 200%.
- Relatório G3: `docs/qa/epic22-g3-identidade-rh.md`.

### Completion Notes

- Serviços e contato mantêm origem, consentimento, campos controlados, payloads e feedback real; `teamSize` é numérico e os dialogs preservam foco.
- O G2 de superfície e o G3 integrado foram concluídos sobre o candidato manifestado, sem acessar os prefixos protegidos e sem ação remota.

### File List

- `src/views/public/InCompany.tsx`
- `src/views/public/SpecialistContact.tsx`
- `src/views/public/Contact.tsx`
- `src/__tests__/views/public/services-contact.test.tsx`
- `src/__tests__/views/public/contact.test.tsx`
- `docs/stories/2026-10-08-epic22-story7-servicos-contato.md`

## QA Results

**PASS local / Ready for Review.** A revisão de superfície está em `docs/qa/epic22-public-portals-visual-review-2026-10-08.md`; o fechamento integrado está em `docs/qa/epic22-g3-identidade-rh.md`. Build, budgets, E2E, Storybook, Axe, responsividade e contratos aplicáveis passaram. Zoom nativo e leitor de tela nativo não foram executados separadamente; o gate registrou reflow equivalente a 200%, sem declarar certificação WCAG ou release.

## Change Log

| Data | Versão | Descrição | Autor |
|---|---:|---|---|
| 2026-10-08 | 0.1 | Story formal criada para serviços/contato v3 com contratos de lead, consentimento e feedback real preservados. | @sm (River) |
| 2026-10-08 | 1.0 | Implementação, G2 e regressão integrada concluídos localmente; story promovida a Ready for Review. | @dev / @qa (Codex) |
