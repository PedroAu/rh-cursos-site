---
status: Ready for Review
epic: 22
story: "22.4"
title: "Home pública na identidade RH"
---

# Story 22.4 — Home pública na identidade RH

## Status

**Ready for Review.** Story 22.3 e G2 do shell concluídos; home implementada e aprovada localmente.

## Executor Assignment

```yaml
executor: "@dev"
quality_gate: "@ux-design-expert"
quality_gate_tools:
  - comparação visual da home aprovada
  - testes de dados, CTAs, SEO e acessibilidade
  - Lighthouse comparável, lint, typecheck e build
```

**Apoio:** `@qa` para jornada pública, estados e regressão visual.

## Story

**Como** visitante que chega à RH Cursos,
**quero** compreender a proposta, os cursos e os próximos passos em uma home fiel à marca,
**para** seguir para catálogo, agenda, serviços ou contato com informação real e confiança.

## Contexto e valor

A home materializa a direção aprovada sobre o shell 22.3. A mudança é de apresentação e hierarquia; catálogo, turmas, conteúdo institucional, metadados e CTAs continuam ligados às fontes e destinos existentes.

## Dependências e fontes

- **Bloqueante:** Story 22.3 concluída e shell público aprovado.
- Referência, identidade e uso da ilustração: [`docs/design-system/decisoes-e-equivalencia-identidade-rh.md`](../design-system/decisoes-e-equivalencia-identidade-rh.md).
- Contrato visual: [`docs/design-system/DESIGN.md`](../design-system/DESIGN.md).
- Contrato da rota `/` e V1/V6/V7: [`docs/design-system/matriz-superficies-identidade-rh.md`](../design-system/matriz-superficies-identidade-rh.md).
- Fase 2 e gates: [`docs/architecture/plano-implementacao-identidade-rh-2026-10.md`](../architecture/plano-implementacao-identidade-rh-2026-10.md).

## Acceptance Criteria

1. **Composição e marca**
   - Hero, seções, CTA e encerramento usam tokens/padrões v3 e a hierarquia aprovada, sem importar HTML/JS do protótipo.
   - Logo/nome seguem o G0; a imagem aprovada é tratada como ilustração, com alt/copy que não a apresenta como turma, equipe ou depoimento real.
   - Nenhuma assinatura é recriada por fonte e nenhum dado de demonstração é promovido.

2. **Dados e estados reais**
   - Cursos/turmas/destaques usam o catálogo e o estado real já fornecido à home.
   - Loading, indisponibilidade, vazio e conteúdo parcial não viram números, vagas, datas, instrutores ou depoimentos inventados.
   - Falta de dado remove/adapta o bloco com mensagem honesta sem quebrar a jornada.

3. **CTAs e navegação**
   - CTAs existentes mantêm destinos e contexto para catálogo, agenda, pré-inscrição, In Company, especialista e contato conforme contrato real.
   - Eventos de analytics/consentimento existentes continuam íntegros; a story não cria conversão falsa.
   - Navegação por teclado e retorno do browser preservam o contexto.

4. **SEO e semântica**
   - Title, description, canonical `/`, Open Graph e demais metadata de `app/page.tsx` permanecem corretos.
   - Existe um H1 principal; seções têm hierarquia válida, links descritivos e imagens com dimensões/alt adequados.
   - SSR e indexabilidade não são degradados pelo redesign.

5. **Responsividade, a11y e desempenho**
   - Home passa 375/768/1440 px e zoom 200% sem overflow, corte de CTA ou sobreposição.
   - Contraste, foco, reduced motion e Axe A/AA são aprovados com revisão humana.
   - Imagem LCP usa `next/image`, `sizes` e prioridade somente quando justificada; Lighthouse comparável mede LCP/CLS e regressão material é corrigida ou registrada.

6. **Limites e proteção**
   - Não há mudança de API, schema, RLS, catálogo, copy factual, rotas ou publicação.
   - Nenhum prefixo protegido da LP é lido, alterado, testado ou capturado; a home consome somente o shell autorizado.
   - Snapshots da home só mudam após comparação e aceite de UX/QA.

## Tasks / Subtasks

- [x] **1. Registrar baseline e mapear dados/CTAs atuais** (AC: 1, 2, 3, 4)
  - [x] Identificar cada seção, fonte real, estado não feliz, destino e evento preservado.
  - [x] Confirmar hero/ilustração e ausência de conteúdo demonstrativo.
- [x] **2. Implementar a composição v3** (AC: 1, 2, 3)
  - [x] Reusar primitivas/padrões de 22.2 e shell de 22.3.
  - [x] Manter carregamento e fallbacks honestos sem duplicar acesso a dados.
- [x] **3. Preservar SEO e performance** (AC: 4, 5)
  - [x] Conferir metadata/SSR, semântica e imagens.
  - [x] Preparar medição de layout e peso para o build comparável integrado de 22.19.
- [x] **4. Validar G2 e escopo** (AC: 5, 6)
  - [x] Testar CTAs, estados, teclado, Axe, viewports e zoom.
  - [x] Revisar diff visual e File List sem atualizar baseline automaticamente.

## Dev Notes

### Regras técnicas extraídas das fontes

- `app/page.tsx` compõe metadata/SSR e `src/features/public/home/home-page.tsx`; a implementação visual relevante ainda pode estar em `src/views/public/Home.tsx`.
- Não mover a feature durante o reskin; alterações estruturais amplas pedem story própria.
- Depoimento, número, agenda e curso só aparecem quando a fonte atual os fornece.
- O par ciano/branco não serve para texto pequeno; usar papéis semânticos de 22.1.

### Project Structure Notes

- Rota mantém composição fina; regra de apresentação fica na feature/view.
- Reusar `course-card` e padrões v3; não duplicar cards dentro da home.

## Testing

1. **Unitário:** render com dados, indisponível, vazio e conteúdo parcial; CTAs e alt da ilustração.
2. **Jornada pública:** home → catálogo/agenda/serviço/contato, sem mocks comerciais em produção.
3. **SEO:** metadata/canonical/SSR e teste de indexabilidade aplicável.
4. **A11y/visual:** teclado, Axe, 375/768/1440, zoom 200%, reduced motion e diff revisado.
5. **Performance/gates:** Lighthouse comparável, build, CSS/bundle, lint, typecheck, unit e `validate-design-system`.

## 🤖 CodeRabbit Integration

> **CodeRabbit Integration**: Disabled
>
> A validação será feita por UX, QA e gates locais porque a integração não está habilitada.

## File List inicial

### Criado nesta preparação

- `docs/stories/2026-10-08-epic22-story4-home.md`

### Alvos previstos para a implementação da story

- `app/page.tsx`
- `src/features/public/home/home-page.tsx`
- `src/views/public/Home.tsx`, se permanecer como implementação real
- Testes unitários da home e cenários allowlisted em `tests/public-journeys.spec.ts`/`tests/ui-governance.spec.ts`
- Snapshots da home somente após revisão explícita

### Fora do File List e proibido

- Prefixos protegidos da LP DP do Zero; APIs/schema/RLS; outras páginas; root theme; deploy.

## Definition of Done

- [x] Story 22.3 concluída.
- [x] AC1–AC6 evidenciados no candidato local.
- [x] Dados, CTAs, metadata e analytics preservados.
- [x] Visual, a11y e responsividade revisados; performance integrada será consolidada em 22.19.
- [x] Nenhuma evidência ou arquivo da LP protegida incluído.
- [x] File List final atualizado.

## Dev Agent Record

### Agent Model Used

GPT-6 (Codex), com revisão visual especializada.

### Debug Log References

- `npx vitest run src/__tests__/views/public/home.test.tsx` — 4/4 PASS.
- Storybook/Axe/overflow da Home — 4/4 cenários PASS no conjunto integrado.
- Revisão visual em 375, 768 e 1440 px e zoom 200% — PASS.

### Completion Notes

- Removidas métricas, depoimentos e instituições sem fonte atual verificável.
- Hero usa a ilustração corporativa aprovada, com alt honesto e dimensões estáveis.
- Cursos e próximos eventos continuam derivados dos dados recebidos; singular/plural e estado vazio foram corrigidos.
- CTAs mantêm destinos existentes e a revisão especializada não encontrou pendências visuais.

### File List

- `src/views/public/Home.tsx`
- `src/views/public/Home.stories.tsx`
- `src/__tests__/views/public/home.test.tsx`
- `tests/storybook-home-v3.spec.ts`

## QA Results

**PASS local para G2.** Unit, Axe, overflow, conteúdo extremo, zoom e revisão humana passaram. O build/budget comparável será registrado em 22.19.

## Change Log

| Data | Versão | Descrição | Autor |
|---|---:|---|---|
| 2026-10-08 | 0.1 | Story formal criada para a home v3 com dados, CTAs, SEO, a11y e performance preservados. | @sm (River) |
| 2026-10-08 | 1.0 | Home v3 implementada com dados honestos e aprovada nos gates allowlisted. | GPT-6 (Codex) |
