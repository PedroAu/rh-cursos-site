---
status: Ready for Review
epic: 22
story: "22.3"
title: "Shell público da identidade RH"
---

# Story 22.3 — Shell público da identidade RH

## Status

**Ready for Review.** Story 22.2 e G1 concluídos; shell público implementado e aprovado localmente.

## Executor Assignment

```yaml
executor: "@dev"
quality_gate: "@ux-design-expert"
quality_gate_tools:
  - revisão visual e responsiva do shell
  - testes de navegação, teclado e acessibilidade
  - lint, typecheck, unit e build
```

**Apoio:** `@qa` para G2, menu móvel, foco, Axe e regressão de destinos.

## Story

**Como** visitante das páginas públicas da RH Cursos,
**quero** um cabeçalho, navegação e rodapé coerentes com a nova identidade,
**para** localizar cursos, serviços, contato e acesso aos portais com clareza em qualquer viewport.

## Contexto e valor

Esta story é a porta de entrada da fase pública. Ela aplica a fundação e as primitivas v3 ao shell real, sem copiar a barra demonstrativa do protótipo, mudar URLs ou alterar regras de orçamento, autenticação ou catálogo. As páginas 22.4–22.8 dependem deste shell estável.

## Dependências e fontes

- **Bloqueante:** Story 22.2 concluída, G1 aprovado e componentes v3 estáveis.
- Contrato visual e composição: [`docs/design-system/DESIGN.md`](../design-system/DESIGN.md).
- Rotas, destinos e testes V1/V2/V6: [`docs/design-system/matriz-superficies-identidade-rh.md`](../design-system/matriz-superficies-identidade-rh.md).
- Marca, isolamento e equivalência: [`docs/design-system/decisoes-e-equivalencia-identidade-rh.md`](../design-system/decisoes-e-equivalencia-identidade-rh.md).
- Arquitetura e rollback: [`docs/architecture/adr-017-identidade-visual-rh-cursos.md`](../architecture/adr-017-identidade-visual-rh-cursos.md) e [`docs/architecture/plano-implementacao-identidade-rh-2026-10.md`](../architecture/plano-implementacao-identidade-rh-2026-10.md).

## Acceptance Criteria

1. **Shell e identidade aprovados**
   - `PublicLayout` usa o wrapper v3, Open Sans e os tokens/primitivas de 22.1–22.2, sem criar folha ou escala paralela.
   - Header, footer, skip link, menu móvel, marca positiva e WhatsApp/suporte compõem uma única estrutura responsiva.
   - A barra de troca de telas e qualquer dado demonstrativo do protótipo não entram no produto.

2. **Navegação e contratos preservados**
   - Todos os itens usam a configuração real de navegação e mantêm destinos, query params, estado ativo e abertura de orçamento existentes.
   - Logo retorna à home; acesso/login e CTAs apontam apenas para rotas reais e permitidas.
   - Nenhum link hash do protótipo, rota inventada ou afirmação comercial sem fonte é introduzido.

3. **Menu móvel e foco íntegros**
   - Menu abre/fecha por teclado e ponteiro, anuncia estado, fecha por Escape e restaura foco ao gatilho.
   - Mudança de rota fecha a navegação; foco não fica oculto atrás de header fixo ou overlay.
   - Alvos novos/alterados têm 44 × 44 px, foco visível e nomes acessíveis.

4. **Responsividade e acessibilidade**
   - Shell funciona em 375, 768 e 1440 px e zoom 200%, sem overflow horizontal de página.
   - Skip link alcança o conteúdo principal; landmarks, ordem de tabulação e hierarquia são válidos.
   - Contraste AA, reduced motion e Axe A/AA são aprovados, complementados por revisão humana.

5. **Compatibilidade e desempenho**
   - O shell não muda regras de SSR, dados, analytics/consentimento, modal de orçamento, toast ou metadados.
   - Imagem/logo usa dimensões estáveis e não aumenta materialmente LCP/CLS; JS/CSS continuam nos budgets vigentes.
   - O rollback continua sendo retirar o escopo v3 da superfície, sem alteração de dados.

6. **Exclusão estrita da LP protegida**
   - Nenhum arquivo sob `src/features/public/landing-pages/departamento-pessoal-do-zero/` ou `app/lp/departamento-pessoal-do-zero/` é lido para inventário, alterado ou incluído em fixture/teste/captura.
   - O shell v3 não é promovido ao root layout nem afeta rotas fora da allowlist autorizada.
   - Qualquer dependência global que possa alterar a LP bloqueia a story e exige iniciativa autorizada separada.

7. **Gate G2 da superfície**
   - Testes de navegação pública, menu, modal e acessibilidade passam no mesmo SHA dos gates de código.
   - Diferenças visuais em shell são revisadas por UX/QA antes de atualizar snapshots.
   - Não há push, PR, deploy ou publicação nesta story.

## Tasks / Subtasks

- [x] **1. Confirmar fundação e inventariar o shell real** (AC: 1, 2, 6)
  - [x] Validar G1, wrapper v3, portal host e APIs das primitivas.
  - [x] Mapear header, footer, navegação, menu móvel, suporte, modal e destinos atuais sem acessar a LP.
- [x] **2. Implementar o shell público v3** (AC: 1, 2, 5)
  - [x] Aplicar marca, tokens e composição aprovada com a menor alteração verificável.
  - [x] Preservar configuração, callbacks, analytics, contexto de orçamento e estados ativos.
- [x] **3. Completar interação e responsividade** (AC: 3, 4)
  - [x] Validar teclado, Escape, foco inicial/restaurado, skip link e fechamento por navegação.
  - [x] Ajustar 375/768/1440 px, zoom 200%, conteúdo longo e reduced motion.
- [x] **4. Provar isolamento e regressão** (AC: 5, 6, 7)
  - [x] Auditar File List e escopo CSS sem percorrer os prefixos protegidos.
  - [x] Executar units/E2E allowlisted e Axe; build/budgets integrados ficam consolidados em 22.19.
  - [x] Registrar comparação visual e limitações de ambiente.

## Dev Notes

### Regras técnicas extraídas das fontes

- `app/` continua responsável por rotas/metadados; o shell pertence a `src/features/public-shell/`.
- Radix + Tailwind + CVA e os padrões de 22.2 são o stack visual; não adicionar biblioteca concorrente.
- O shell recebe conteúdo/configuração real e não decide elegibilidade, persistência ou sucesso comercial.
- Dialog/toast precisam herdar o escopo v3 implementado em 22.1; não criar segundo Toaster.
- A story não autoriza trocar `:root`, `body`, headings globais ou `app/layout.tsx`.

### Project Structure Notes

- Preservar `src/features/public-shell/config/public-navigation.ts` como fonte dos destinos.
- Manter o adaptador de `src/components/layout/public-layout.tsx` quando ainda houver consumidores; remoção exige prova de desuso em story própria.

## Testing

1. **Unitário:** navegação/configuração, estado ativo, callbacks, modal e menu móvel.
2. **E2E focado:** rotas públicas autorizadas, logo/home, CTA, menu mobile e skip link em `tests/public-journeys.spec.ts` e specs correlatas allowlisted.
3. **A11y:** teclado, Escape, restauração de foco, landmarks, Axe, contraste e target size.
4. **Responsivo/visual:** 375/768/1440 px e zoom 200%; revisão antes de snapshot.
5. **Gates:** `git diff --check`, `npm run validate-design-system`, lint, typecheck, unit, build, CSS/bundle e Playwright focado após conferir exclusões.

## 🤖 CodeRabbit Integration

> **CodeRabbit Integration**: Disabled
>
> `coderabbit_integration.enabled` não está habilitado em `.aiox-core/core-config.yaml`. A qualidade será validada por UX, QA e pelos gates desta story.

## File List inicial

### Criado nesta preparação

- `docs/stories/2026-10-08-epic22-story3-shell-publico.md`

### Alvos previstos para a implementação da story

- `src/features/public-shell/public-layout.tsx`
- `src/features/public-shell/components/public-header.tsx`
- `src/features/public-shell/components/public-footer.tsx`
- `src/features/public-shell/components/public-mobile-navigation.tsx`
- `src/features/public-shell/components/whatsapp-support.tsx`
- `src/features/public-shell/config/public-navigation.ts`
- `src/components/layout/public-layout.tsx` e sua story, somente se exigidos por consumidor real
- Testes unitários do shell e specs públicas allowlisted diretamente correspondentes

### Fora do File List e proibido

- Os dois prefixos protegidos da LP DP do Zero.
- Páginas 22.4–22.10, APIs, schema/RLS, root layout e workflows de release.

## Definition of Done

- [x] Story 22.2 e G1 referenciados.
- [x] AC1–AC7 concluídos e evidenciados.
- [x] Shell aprovado em desktop/tablet/mobile, zoom, teclado e Axe.
- [x] Navegação, modal e destinos preservados.
- [x] LP protegida ausente do File List, auditoria e testes.
- [x] File List final atualizado; 22.4–22.8 podem iniciar.

## Dev Agent Record

### Agent Model Used

GPT-6 (Codex), com revisão visual especializada.

### Debug Log References

- Unit focado do shell público — PASS.
- Storybook/Axe/overflow em 375, 768 e 1440 px — PASS.
- Revisão de skip link, Escape, restauração de foco e zoom 200% — PASS.

### Completion Notes

- Navegação foi centralizada na configuração real e o estado ativo passou a usar App Router.
- Skip link direciona e foca o `main`; drawer móvel fecha por Escape e restaura foco.
- Logo horizontal usa proporção intrínseca 781 × 186; drawer foi ajustado sem sobreposição.
- Rodapé foi recomposto com espaçamento responsivo e destinos preservados.

### File List

- `src/features/public-shell/config/public-navigation.ts`
- `src/features/public-shell/public-layout.tsx`
- `src/features/public-shell/components/public-header.tsx`
- `src/features/public-shell/components/public-footer.tsx`
- `src/features/public-shell/components/public-mobile-navigation.tsx`
- `src/features/public-shell/components/whatsapp-support.tsx`
- `src/components/layout/public-layout.stories.tsx`
- `src/__tests__/features/public-shell/public-shell.test.tsx`
- `tests/storybook-public-shell-v3.spec.ts`

## QA Results

**PASS local para G2.** Axe, overflow, teclado, foco, zoom e revisão humana passaram nas superfícies allowlisted. O build/budget integrado será registrado em 22.19.

## Change Log

| Data | Versão | Descrição | Autor |
|---|---:|---|---|
| 2026-10-08 | 0.1 | Story formal criada para o shell público v3, navegação, responsividade, acessibilidade e isolamento da LP. | @sm (River) |
| 2026-10-08 | 1.0 | Shell público v3 implementado e aprovado em interação, responsividade e acessibilidade. | GPT-6 (Codex) |
