---
status: Ready for Review
epic: 22
story: "22.18"
title: "Portal do instrutor na identidade RH"
---

# Story 22.18 — Portal do instrutor na identidade RH

## Status

**Ready for Review — implementação, isolamento por papel e G2 concluídos localmente; publicação não executada.**

## Executor Assignment

```yaml
executor: "@dev"
quality_gate: "@qa"
quality_gate_tools:
  - testes de sessão e acesso por papel
  - testes de turmas/alunos associados
  - Axe, teclado e responsividade
  - lint, typecheck e build
```

**Apoio:** `@ux-design-expert` para a adaptação aprovada no G0 e `@architect` para isolamento de dados do instrutor.

## Story

**Como** instrutor autenticado,
**quero** consultar minhas turmas e os alunos associados no portal com a identidade RH,
**para** encontrar o contexto autorizado sem acessar administração, dados de outros instrutores ou funções educacionais não existentes.

## Contexto e valor

O portal do instrutor também exige adaptação, pois o protótipo não cobre sua jornada integral. O G0 aprovou reutilizar a fundação visual com hierarquia específica, preservando `InstructorPortal`, sessão SSR e associações reais. O redesign não cria presença, notas, materiais, mensagens ou edição de cadastros administrativos.

## Dependências e fontes

- **Bloqueantes:** Story 22.9 e Story 22.11 concluídas.
- Adaptação/omissões do portal: [`docs/design-system/decisoes-e-equivalencia-identidade-rh.md`](../design-system/decisoes-e-equivalencia-identidade-rh.md).
- Requisitos de `/instrutor`: [`docs/design-system/matriz-superficies-identidade-rh.md`](../design-system/matriz-superficies-identidade-rh.md).
- Contrato visual/a11y: [`docs/design-system/DESIGN.md`](../design-system/DESIGN.md).
- Sessão, papéis e gates: [`docs/architecture/plano-implementacao-identidade-rh-2026-10.md`](../architecture/plano-implementacao-identidade-rh-2026-10.md).

## Acceptance Criteria

1. **Adaptação visual aprovada aplicada**
   - `/instrutor` usa shell, tokens, tipografia, cards/tabelas e estados v3 conforme G0.
   - A composição prioriza identidade, turmas e alunos associados sem copiar controles administrativos.
   - Dados operacionais continuam vindo das fontes atuais.

2. **Turmas e alunos associados preservados**
   - Todas as informações hoje disponíveis ao instrutor continuam acessíveis com relações/rótulos corretos.
   - `#turmas` e `#alunos` mantêm navegação, foco/scroll e link direto.
   - Aluno/turma não associados ao instrutor não aparecem por busca, navegação direta ou estado hidratado.

3. **Estados reais e honestos**
   - Loading, vazio, parcial, indisponível, sessão expirada e erro recuperável são distintos.
   - Ausência de turmas/alunos não é preenchida com fixture nem tratada como erro de autorização.
   - Retry/logout/retorno usam comportamentos atuais e feedback verdadeiro.

4. **Isolamento de sessão, papel e dados**
   - `app/instrutor/layout.tsx` mantém guard no servidor; anônimo, aluno e papel não autorizado são bloqueados/redirecionados.
   - O instrutor recebe somente associações autorizadas; PII e dados de outros instrutores não aparecem em HTML, logs, fixtures ou respostas.
   - Compartilhar shell não concede menus/admin actions nem altera RBAC/API/RLS.

5. **Âncoras e navegação acessíveis**
   - Links/âncoras têm destino único, landmarks/títulos claros e foco coerente.
   - Teclado, skip link e foco visível funcionam sem armadilha; tabelas/listas mantêm leitura acessível.
   - Links reais preservam semântica e contexto.

6. **Sem expansão funcional**
   - Presença, notas, avaliações, materiais, mensagens, edição de aluno/turma e automações novas ficam omitidos.
   - A interface não apresenta ação desabilitada que prometa capacidade inexistente.
   - Nenhuma API/schema/dependência é criada para imitar o protótipo/admin.

7. **Acessibilidade, responsividade e desempenho**
   - 375/768/1440 px e zoom 200% preservam leitura, turmas e alunos, com scroll interno acessível quando necessário.
   - Axe A/AA, contraste, ordem de leitura, targets, reduced motion e leitor de tela são revisados.
   - Portal não carrega editor/admin/gráficos desnecessários.

8. **Exclusão estrita da LP Departamento Pessoal do Zero**
   - Nenhum arquivo dos prefixos protegidos é lido, alterado, testado ou capturado.
   - Nenhuma turma/aluno da campanha é usado como fixture desta story.
   - Não há estilo/token global fora do wrapper autorizado.

9. **G2 e limites de entrega**
   - Unit, integração sessão/dados, E2E de acesso, Axe, responsividade, lint, typecheck, build, DS e budgets passam no mesmo SHA.
   - Não há push, PR, deploy, publicação ou operação em produção.

## Tasks / Subtasks

- [x] **1. Confirmar auth, shell e adaptação G0** (AC: 1, 4, 8)
  - [x] Referenciar gates de 22.9/22.11 e inventariar contratos autorizados.
  - [x] Mapear cada bloco visual a dados/ações atuais.
  - [x] Rejeitar controles administrativos/educacionais sem contrato e qualquer dependência da LP.

- [x] **2. Implementar apresentação v3** (AC: 1, 2, 5, 7)
  - [x] Adaptar `InstructorPortal` com primitivas/padrões v3.
  - [x] Preservar `#turmas`/`#alunos`, landmarks, foco e navegação.
  - [x] Tratar tabelas/listas e conteúdo longo nas larguras alvo.

- [x] **3. Implementar estados e limites** (AC: 2, 3, 6)
  - [x] Distinguir loading/vazio/parcial/indisponível/sessão expirada/erro.
  - [x] Omitir presença, notas, materiais, mensagens e edição sem contrato.
  - [x] Preservar retry/logout e feedback verdadeiro.

- [x] **4. Provar isolamento por papel e associação** (AC: 3, 4)
  - [x] Testar instrutor válido, anônimo, aluno/admin e acesso cruzado negado.
  - [x] Verificar consultas/HTML/logs sem dados não associados.
  - [x] Preservar sessão SSR e autorização em API/RLS.

- [x] **5. Executar G2** (AC: 7, 8, 9)
  - [x] Rodar suites focadas, Axe, responsividade e gates técnicos.
  - [x] Revisar visualmente a adaptação G0 e registrar divergências aceitas.
  - [x] Auditar bundle, diff/File List e exclusão da LP.

## Dev Notes

- `src/views/portal/InstructorPortal.tsx` permanece na camada atual; não refatorar arquitetura junto do reskin.
- O guard fica em `app/instrutor/layout.tsx`; UI cliente não substitui autorização.
- Âncoras `#turmas` e `#alunos` são parte do contrato.
- Dados de aluno exigem associação e minimização; aparência não autoriza expansão de PII.

## Testing

1. **Unitário:** turmas/alunos associados, estados completos, rótulos e ausência de funções não suportadas.
2. **Sessão/RBAC:** instrutor válido, anônimo, papel incorreto, sessão expirada e acesso cruzado negado.
3. **Dados:** somente associações do instrutor; ausente/parcial/erro sem fixture ou PII alheia.
4. **Navegação/a11y:** âncoras, foco, teclado, tabela/lista, Axe, contraste e leitor de tela.
5. **Responsividade/perf:** 375/768/1440, zoom 200%, conteúdo longo e bundle sem módulos admin pesados.
6. **Guarda da LP:** diff/allowlist sem ler, importar ou navegar nos prefixos protegidos.
7. **Gates:** `git diff --check`, `npm run validate-design-system`, `npm run lint`, `npm run typecheck`, `npm run test:unit`, Playwright focado, `npm run build`, `npm run css:check` e `npm run bundle:check`.

## 🤖 CodeRabbit Integration

> **CodeRabbit Integration**: Disabled
>
> QA, UX e arquitetura validam adaptação, associação e papéis com os gates locais.

## File List inicial

### Criado nesta preparação

- `docs/stories/2026-10-08-epic22-story18-portal-instrutor.md`

### Alvos previstos para a implementação da story

- `src/views/portal/InstructorPortal.tsx`
- `app/instrutor/page.tsx`
- `app/instrutor/layout.tsx` — somente se necessário para preservar/aplicar o shell já aprovado, sem mover o guard ao cliente.
- Testes unitários/E2E diretamente correspondentes ao portal, sessão e isolamento de dados.

### Fora do File List e proibido

- `src/features/public/landing-pages/departamento-pessoal-do-zero/**`
- `app/lp/departamento-pessoal-do-zero/**`
- Novos recursos educacionais, APIs/schemas/RLS, produção e workflows de release.

## Definition of Done

- [x] Stories 22.9 e 22.11 concluídas e referenciadas.
- [x] AC1–AC9 evidenciados no mesmo SHA.
- [x] Turmas, alunos associados, âncoras e estados reais preservados.
- [x] Acesso e dados isolados para o papel instrutor.
- [x] Nenhuma leitura/alteração/teste/captura da LP protegida.
- [x] File List final atualizado.

## Dev Agent Record

### Agent Model Used

GPT-6 (Codex)

### Debug Log References

- `npx vitest run` focado nos portais — 12/12 PASS.
- `tests/storybook-portals-v3.spec.ts` — 32/32 PASS.
- Storybook integrado final — 222/222 PASS.
- E2E final allowlisted — 40/40 PASS, incluindo sessão, papéis e acessos negados.
- `npm run typecheck:epic22`, build e budgets — PASS.
- Evidência: `docs/qa/epic22-public-portals-visual-review-2026-10-08.md` e `docs/qa/epic22-g3-identidade-rh.md`.

### Completion Notes

- O portal do instrutor preserva perfil, especialidade, turmas e alunos associados, com estados reais e sem adicionar presença, notas, materiais ou mensagens.
- A revisão cobriu 375/768/1440 px, reflow equivalente a 200%, Axe, teclado, foco e estados populado/vazio/indisponível/sessão expirada.
- Nenhum prefixo protegido foi lido, renderizado, testado ou capturado.

### File List

- `app/instrutor/page.tsx`
- `src/views/portal/InstructorPortal.tsx`
- `src/lib/supabase/portal-data.ts`
- `src/lib/supabase/portal-server.ts`
- `src/views/portal/Portals.stories.tsx`
- `src/__tests__/lib/portal-data.test.ts`
- `src/__tests__/views/portal/portals.test.tsx`
- `tests/storybook-portals-v3.spec.ts`
- `docs/stories/2026-10-08-epic22-story18-portal-instrutor.md`

## QA Results

**PASS local / Ready for Review.** Portais: 12/12 unitários focados e 32/32 cenários de Storybook; o rerun integrado final teve 222/222 cenários e o E2E allowlisted 40/40. A evidência não afirma autenticação ou dados de produção. Zoom nativo e leitor de tela nativo não foram executados separadamente.

## Change Log

| Data | Versão | Descrição | Autor |
|---|---:|---|---|
| 2026-10-08 | 0.1 | Story formal criada para portal do instrutor, adaptação G0, associações reais e isolamento por papel. | @sm (River) |
| 2026-10-08 | 1.0 | Portal implementado e validado em G2/G3 local; story promovida a Ready for Review. | @dev / @qa (Codex) |
