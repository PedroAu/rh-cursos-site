# Story: Higiene e consistência de cursos/turmas (código morto e campos órfãos)

## Status
Done — os resíduos sem contrato foram removidos e os campos mantidos possuem origem, persistência e uso observável

## Executor Assignment
executor: "@dev"
quality_gate: "@architect"
quality_gate_tools:
  - npm run typecheck
  - npm run lint
  - npm run test:unit
  - npm run build

## Story
**As a** desenvolvedor mantendo o domínio de cursos/turmas,
**I want** eliminar campos capturados-mas-descartados, código morto e pareamentos frágeis,
**so that** o modelo de dados do formulário, da persistência e da página fique coerente e sem armadilhas de manutenção.

## 🤖 CodeRabbit Integration
> **CodeRabbit Integration**: Disabled
>
> `coderabbit_integration.enabled` não está definido em `.aiox-core/core-config.yaml`.
> A validação de qualidade usará revisão manual (@architect quality gate) e os quality gates declarados nesta story.

## Acceptance Criteria
1. **`featured`/`featuredCourseIds`:** hoje o form captura ambos mas `mapCourse` devolve sempre `featuredCourseIds: []` (`src/lib/supabase/mappers.ts:330`), descartando o cadastro. Decidir por persistir de verdade **ou** remover os campos do form — a story implementa a decisão de forma que não sobre campo órfão (capturado e ignorado).
2. **`price`/`notes` de turma:** existem em `TrainingClass` (`src/types/index.ts:150-151`) mas não têm campo no form de turma e a página usa sempre `course.price`. Decidir por expor no form e usar na página **ou** remover do tipo — sem deixar campo do tipo sem origem/uso.
3. **Código morto de modalidade:** o ramo `"Ao vivo online"` de `formatModalityLabel` (`src/views/public/CourseDetail.tsx:58-61`) retorna a mesma string nos dois lados do ternário; simplificar.
4. **Pareamento de highlights:** `buildHighlightCards` (`CourseDetail.tsx:172-183`) pareia `benefits[i]` com `objectives[i]` por índice, desalinhando quando as listas têm tamanhos diferentes; corrigir para um pareamento que não produza descrições trocadas.
5. **Qualidade:** `npm run typecheck`, `npm run lint`, `npm run test:unit` e `npm run build` passam.

## Tasks / Subtasks
- [x] Resolver `featured`/`featuredCourseIds` (AC: 1) — `featuredCourseIds` foi removido do formulário, tipo, mappers e fixtures; `featured` permanece porque persiste como `destaque` e é exibido no cartão público.
- [x] Resolver `price`/`notes` de turma (AC: 2) — ambos são editáveis no formulário; preço participa da resolução pública e observações persistem em `turma.observacoes`.
- [x] Simplificar `formatModalityLabel` (AC: 3).
- [x] Corrigir `buildHighlightCards` (AC: 4).
- [x] Garantir gates verdes (AC: 5) — `lint`, `typecheck`, `test:unit` (574/574) e `build` passam.

## Dev Notes
- A conclusão preserva o comportamento já observável: não introduz cursos relacionados e apenas elimina o resíduo de `featuredCourseIds`, que já não era capturado pelo formulário nem persistido. `featured` continua funcional como `destaque`.
- Depende conceitualmente das stories de divergências e ADR-015 F3 apenas para evitar conflito de merge nos mesmos arquivos (`mappers.ts`, `admin-resource-configs.tsx`, `CourseDetail.tsx`); executar por último.

### Relevant Source Tree
```
src/lib/supabase/mappers.ts
src/types/index.ts
src/lib/admin-resource-configs.tsx
src/views/public/CourseDetail.tsx
```

### Testing
- Unit (Vitest): `npm run test:unit`. Gate (@architect): typecheck, lint, test:unit, build.

## Change Log
| Date | Version | Description | Author |
|---|---|---|---|
| 2026-07-14 | 0.1 | Story de higiene criada a partir da análise de divergências (P2): campos órfãos `featured`/`featuredCourseIds` e `price`/`notes`, código morto de modalidade e pareamento frágil de highlights. Draft aguardando validação @po. | @architect (Aria) |
| 2026-07-15 | 0.2 | Implementação parcial (commit `231541e`): AC3 (dead code de modalidade) e AC4 (pareamento frágil benefits×objectives) corrigidos com teste de regressão explícito (fixture com 3 benefits/2 objectives). AC1 e AC2 permanecem bloqueados — ambos exigem micro-decisão de produto (persistir vs. remover campo) que a própria story reserva para @po, para não inventar comportamento (Constitution Art. IV). AC2 parcialmente resolvido de forma incidental pela Story 17.3 da Épica 17 (preço de turma). Status: Draft → In Progress (parcial). | @dev (sessão de fechamento) |
| 2026-10-27 | 0.3 | Reconciliação no código atual: `featuredCourseIds` já estava ausente do formulário e foi removido do contrato morto; `featured` segue persistido/exibido; `price` e `notes` de turma têm formulário e persistência. Lint, typecheck, 77 testes focados, 1.281 unitários, 10 testes funcionais do admin e build de produção com configuração pública canônica passaram. Story promovida a Done. | @dev (Codex) |
