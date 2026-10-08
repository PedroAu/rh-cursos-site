---
status: Ready for Review
epic: 22
story: "22.13"
title: "Dashboard administrativo e prioridades derivadas"
---

# Story 22.13 — Dashboard administrativo e prioridades derivadas

## Status

**Ready for Review — implementação e G2 concluídos localmente; publicação não executada.**

## Executor Assignment

```yaml
executor: "@dev"
quality_gate: "@qa"
quality_gate_tools:
  - testes unitários dos modelos do dashboard
  - testes de destinos e filtros
  - Axe e responsividade
  - lint, typecheck e build
```

**Apoio:** `@po` para semântica dos indicadores e `@ux-design-expert` para hierarquia e estados sem dados.

## Story

**Como** pessoa administradora,
**quero** uma visão geral na identidade RH com indicadores e prioridades derivados de dados reais,
**para** reconhecer o estado da operação e abrir o contexto correto sem confundir matrícula, pagamento ou realização de turma.

## Contexto e valor

O dashboard da referência sugere KPIs, prioridades e atividade. O runtime e seus modelos continuam sendo a autoridade. Esta story reorganiza a apresentação e preserva destinos/filtros atuais; não cria motor de prioridade financeira, gráficos, receita ou sinalização de pagamento sem campo contratual.

## Dependências e fontes

- **Bloqueante:** Story 22.11 concluída.
- Classificação de controles e omissões: [`docs/design-system/decisoes-e-equivalencia-identidade-rh.md`](../design-system/decisoes-e-equivalencia-identidade-rh.md).
- Requisitos da Visão geral: [`docs/design-system/matriz-superficies-identidade-rh.md`](../design-system/matriz-superficies-identidade-rh.md).
- Tokens, estados e a11y: [`docs/design-system/DESIGN.md`](../design-system/DESIGN.md).
- Gate G2 e separação matrícula/pagamento: [`docs/architecture/plano-implementacao-identidade-rh-2026-10.md`](../architecture/plano-implementacao-identidade-rh-2026-10.md).

## Acceptance Criteria

1. **Indicadores vêm dos modelos reais**
   - KPIs, atividade, próximas turmas e resumos exibidos são derivados de `dashboard-metrics`, `dashboard-overview`, `dashboard-activity` ou fontes contratuais equivalentes.
   - Ausência/erro de dados produz estado honesto e não zero, tendência ou status inventado.
   - Labels, unidades e datas correspondem ao significado do campo de origem.

2. **Matrícula, pagamento e turma permanecem distintos**
   - Texto e destaque não inferem pagamento recebido a partir de pré-inscrição/matrícula.
   - Realização, capacidade, ocupação e situação da turma usam seus próprios contratos.
   - “Prioridade financeira” só aparece se uma fonte real e regra já aprovada sustentarem o resultado; caso contrário, fica omitida.

3. **Destinos e filtros corretos**
   - Cada card/linha acionável abre a rota administrativa existente com o filtro/contexto correspondente.
   - IDs e status reais são preservados; nomenclaturas do protótipo não substituem enums do domínio.
   - Links sem destino contratual são conteúdo não interativo ou são removidos.

4. **Hierarquia visual e leitura operacional**
   - A identidade v3 organiza título, período/contexto, KPIs, próximas turmas e atividade sem reduzir informação necessária.
   - Valores e tendências têm descrição acessível; cor/ícone não são o único meio de distinguir estado.
   - Conteúdo longo, valores ausentes e números grandes não quebram cards ou leitura.

5. **Estados completos**
   - Loading, vazio, parcial, indisponível e erro recuperável são distintos e anunciados.
   - Falha de uma seção não transforma as demais em sucesso fictício nem apaga a navegação.
   - Retry, quando existente, usa a operação atual e oferece feedback verdadeiro.

6. **Acessibilidade e responsividade**
   - Cards/links são operáveis por teclado, têm foco visível, nomes claros e targets adequados.
   - 375/768/1440 px e zoom 200% não geram overflow de página; ordem visual acompanha ordem semântica.
   - Axe A/AA e revisão humana cobrem hierarquia, anúncio de estados e contraste.

7. **Contrato e desempenho preservados**
   - Nenhum endpoint, schema, read model, RBAC ou regra de cálculo é alterado por exigência puramente visual.
   - Gráficos/bibliotecas novas não entram no bundle para reproduzir ilustração do protótipo.
   - Dados demonstrativos ficam restritos a stories/testes e não aparecem no runtime.

8. **Exclusão estrita da LP Departamento Pessoal do Zero**
   - Nenhum arquivo sob os dois prefixos protegidos é lido, alterado, testado ou capturado.
   - Não há mudança global de tokens/defaults e nenhum cenário de browser aponta para a LP.

9. **G2 e limites de entrega**
   - Modelos, destinos, estados, Axe, responsividade, lint, typecheck, unit, build, DS e budgets passam no mesmo SHA.
   - Não há push, PR, deploy, publicação, alteração de dados ou operação em produção.

## Tasks / Subtasks

- [x] **1. Inventariar indicadores e destinos reais** (AC: 1, 2, 3)
  - [x] Mapear elementos atuais para modelos e rotas vigentes.
  - [x] Omitir relatório, alertas e alegações sem contrato.
  - [x] Separar inscrição confirmada de pagamento efetivamente pago nos helpers.

- [x] **2. Implementar composição v3** (AC: 3, 4, 6)
  - [x] Preservar cards, listas e ações suportadas nas primitivas v3.
  - [x] Manter filtros e destinos existentes; o lead selecionado segue no destino.
  - [x] Cobrir conteúdo extremo nas larguras alvo.

- [x] **3. Implementar estados honestos** (AC: 1, 5, 7)
  - [x] Distinguir loading, vazio, parcial, indisponível e erro por fonte.
  - [x] Remover fallback demonstrativo, ações inertes e sucesso financeiro inferido.
  - [x] Validar retry e isolamento de falha por seção em integração.

- [x] **4. Validar domínio e integração** (AC: 1, 2, 3, 7)
  - [x] Testar omissão das ações sem contrato e destino do lead selecionado.
  - [x] Preservar filtros e rótulos derivados já cobertos pelos testes de modelo.
  - [x] Fazer receita/atividade depender de `paymentStatus` e `amountPaid`.

- [x] **5. Executar G2** (AC: 6, 8, 9)
  - [x] Rodar unitário focado e lint restrito.
  - [x] Revisar visualmente e executar Axe/responsividade.
  - [x] Auditar diff e File List sem alterar a LP protegida.

## Dev Notes

- A camada `model/` transforma dados para apresentação; não criar inferências de negócio sem requisito/contrato.
- O termo “pagamento” exige evidência própria. Uma matrícula/pre-inscrição não basta.
- Nova busca global, ranking/priorização financeira e gráficos são backlog separado pelo G0.
- Reutilize primitivas e padrões de 22.2; não adicionar biblioteca de charts para decoração.

## Testing

1. **Unitário:** métricas/overview/activity com dados completos, vazios, parciais e inválidos; labels e unidades.
2. **Navegação:** cards/linhas abrem filtros e rotas reais; item sem contrato não se torna ação.
3. **Semântica:** matrícula, pagamento, ocupação e turma nunca são colapsados em um mesmo status.
4. **A11y/responsivo:** teclado, foco, nomes, contraste, Axe, 375/768/1440 px e zoom 200%.
5. **Guarda da LP:** análise de diff/allowlist sem leitura ou browser na campanha.
6. **Gates:** `git diff --check`, `npm run validate-design-system`, `npm run lint`, `npm run typecheck`, `npm run test:unit`, Playwright focado quando aplicável, `npm run build`, `npm run css:check` e `npm run bundle:check`.

## 🤖 CodeRabbit Integration

> **CodeRabbit Integration**: Disabled
>
> A revisão de domínio/UX/QA e os gates locais substituem a integração não habilitada.

## File List inicial

### Criado nesta preparação

- `docs/stories/2026-10-08-epic22-story13-dashboard-prioridades.md`

### Alvos previstos para a implementação da story

- `src/features/admin/dashboard/admin-dashboard-page.tsx`
- `src/features/admin/dashboard/model/dashboard-metrics.ts`
- `src/features/admin/dashboard/model/dashboard-overview.ts`
- `src/features/admin/dashboard/model/dashboard-activity.ts`
- `app/admin/page.tsx`
- Testes unitários/E2E diretamente correspondentes ao dashboard, modelos e destinos.

### Fora do File List e proibido

- `src/features/public/landing-pages/departamento-pessoal-do-zero/**`
- `app/lp/departamento-pessoal-do-zero/**`
- Novos endpoints/schemas, regras financeiras, bibliotecas de gráficos, produção e workflows de release.

## Definition of Done

- [x] Story 22.11 concluída e shell referenciado.
- [x] AC1–AC9 evidenciados no mesmo SHA.
- [x] KPIs/destinos visíveis têm fonte real e as ações sem contrato foram omitidas.
- [x] Inscrição, pagamento e turma permanecem semanticamente separados nos helpers alterados.
- [x] Nenhuma leitura/alteração/captura da LP protegida neste lote.
- [x] File List final atualizado; 22.15 pode consumir os padrões sem inferir prioridade financeira.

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

- Dashboard mostra somente indicadores e destinos derivados de fontes reais; inscrição e pagamento permanecem semanticamente separados.
- O G2 de superfície e o G3 integrado foram concluídos sobre o candidato manifestado, sem acessar os prefixos protegidos e sem ação remota.

### File List

- `src/features/admin/dashboard/admin-dashboard-page.tsx`
- `src/features/admin/dashboard/model/dashboard-activity.ts`
- `src/features/admin/dashboard/model/dashboard-metrics.ts`
- `src/__tests__/features/admin-dashboard-page.test.tsx`
- `src/__tests__/lib/dashboard-overview.test.ts`
- `tests/epic15-admin-dashboard-fidelity.spec.ts`
- `docs/stories/2026-10-08-epic22-story13-dashboard-prioridades.md`

## QA Results

**PASS local / Ready for Review.** A revisão de superfície está em `docs/qa/epic22-admin-visual-review-2026-10-08.md`; o fechamento integrado está em `docs/qa/epic22-g3-identidade-rh.md`. Build, budgets, E2E, Storybook, Axe, responsividade e contratos aplicáveis passaram. Zoom nativo e leitor de tela nativo não foram executados separadamente; o gate registrou reflow equivalente a 200%, sem declarar certificação WCAG ou release.

## Change Log

| Data | Versão | Descrição | Autor |
|---|---:|---|---|
| 2026-10-08 | 0.1 | Story formal criada para dashboard v3, indicadores derivados, destinos corretos e semântica financeira preservada. | @sm (River) |
| 2026-10-08 | 0.2 | Dashboard sem CTAs/alegações inertes, com deep link de lead e semântica financeira baseada em pagamento real. G2 pendente. | @dev (Codex) |
| 2026-10-08 | 1.0 | Implementação, G2 e regressão integrada concluídos localmente; story promovida a Ready for Review. | @dev / @qa (Codex) |
