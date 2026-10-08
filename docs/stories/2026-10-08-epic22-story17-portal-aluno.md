---
status: Ready for Review
epic: 22
story: "22.17"
title: "Portal do aluno na identidade RH"
---

# Story 22.17 — Portal do aluno na identidade RH

## Status

**Ready for Review — implementação, isolamento por papel e G2 concluídos localmente; publicação não executada.**

## Executor Assignment

```yaml
executor: "@dev"
quality_gate: "@qa"
quality_gate_tools:
  - testes de sessão e acesso por papel
  - testes de dados/estados do portal
  - Axe, teclado e responsividade
  - lint, typecheck e build
```

**Apoio:** `@ux-design-expert` para a adaptação aprovada no G0 e `@architect` para isolamento de sessão/dados.

## Story

**Como** aluno autenticado,
**quero** consultar minhas inscrições e meu perfil no portal com a identidade RH,
**para** encontrar meus dados e navegar pelas âncoras existentes sem receber funções de LMS ou informações de outro papel.

## Contexto e valor

O portal do aluno não foi desenhado integralmente no protótipo. O G0 aprovou uma adaptação que reutiliza tokens, shell e padrões v3, mantendo `StudentPortal`, sessão SSR e dados reais como autoridade. Esta story migra apresentação e estados; não cria certificado, presença, materiais, financeiro ou mensagens.

## Dependências e fontes

- **Bloqueantes:** Story 22.9 (auth/recuperação) e Story 22.11 (shell/papéis) concluídas.
- Adaptação de portal e backlog omitido: [`docs/design-system/decisoes-e-equivalencia-identidade-rh.md`](../design-system/decisoes-e-equivalencia-identidade-rh.md).
- Requisitos de `/aluno`: [`docs/design-system/matriz-superficies-identidade-rh.md`](../design-system/matriz-superficies-identidade-rh.md).
- Contrato visual/a11y: [`docs/design-system/DESIGN.md`](../design-system/DESIGN.md).
- Sessão, papéis e gates: [`docs/architecture/plano-implementacao-identidade-rh-2026-10.md`](../architecture/plano-implementacao-identidade-rh-2026-10.md).

## Acceptance Criteria

1. **Adaptação visual aprovada aplicada**
   - `/aluno` usa shell, tokens, tipografia, cards e estados v3 conforme a adaptação G0.
   - A composição prioriza identidade, resumo, inscrições e perfil sem copiar dados/ações do protótipo administrativo.
   - Asset de marca e linguagem seguem o contrato aprovado; conteúdo operacional vem das fontes atuais.

2. **Inscrições e perfil preservados**
   - Todas as informações hoje disponíveis ao aluno continuam visíveis com rótulos e relações corretas.
   - `#inscricoes` e `#perfil` mantêm navegação, foco/scroll e link direto.
   - Dado ausente, parcial ou indisponível não recebe fallback fictício.

3. **Estados reais e honestos**
   - Loading, vazio, parcial, indisponível, sessão expirada e erro recuperável são distintos e anunciados.
   - Estado de inscrição/matrícula não implica pagamento, presença ou conclusão de curso.
   - Retry/logout/retorno usam comportamentos atuais e feedback verdadeiro.

4. **Isolamento de sessão e dados por papel**
   - `app/aluno/layout.tsx` mantém o guard no servidor; anônimo e outros papéis são redirecionados/bloqueados conforme contrato.
   - O aluno recebe apenas seu perfil e inscrições autorizadas; IDs/PII de terceiros não aparecem em HTML, logs, fixtures ou respostas.
   - Compartilhar shell com admin/instrutor não amplia RBAC, API ou RLS.

5. **Âncoras e navegação acessíveis**
   - Links/âncoras têm destino único, título/landmark claro e foco coerente após navegação.
   - Teclado, skip link, foco visível e retorno funcionam sem armadilha.
   - Navegação não substitui links reais por handlers locais sem semântica.

6. **Sem expansão de LMS**
   - Certificado, presença, materiais, financeiro, mensagens, avaliação e progresso novos permanecem omitidos.
   - Affordance sem contrato não aparece como desabilitada prometendo entrega futura; a superfície mostra apenas capacidades reais.
   - Nenhuma API/schema/dependência é criada para completar a aparência.

7. **Acessibilidade, responsividade e desempenho**
   - 375/768/1440 px e zoom 200% preservam leitura, cards/listas e conteúdo longo sem overflow de página.
   - Axe A/AA, contraste, ordem de leitura, targets, reduced motion e leitor de tela são revisados.
   - Portal não carrega editor/admin/gráfico no bundle por causa do novo shell.

8. **Exclusão estrita da LP Departamento Pessoal do Zero**
   - Nenhum arquivo nos prefixos protegidos é lido, alterado, testado ou capturado.
   - Nenhuma inscrição da campanha é usada como fixture visual/funcional do portal.
   - Não há estilo/token global com efeito fora do wrapper v3 autorizado.

9. **G2 e limites de entrega**
   - Unit, integração de sessão/dados, E2E de acesso, Axe, responsividade, lint, typecheck, build, DS e budgets passam no mesmo SHA.
   - Não há push, PR, deploy, publicação ou operação em produção.

## Tasks / Subtasks

- [x] **1. Confirmar auth, shell e adaptação G0** (AC: 1, 4, 8)
  - [x] Referenciar gates de 22.9/22.11 e inventariar somente contratos do portal autorizado.
  - [x] Mapear cada bloco visual a dados/ações atuais.
  - [x] Rejeitar funções de LMS e qualquer dependência da LP.

- [x] **2. Implementar apresentação v3** (AC: 1, 2, 5, 7)
  - [x] Adaptar `StudentPortal` com primitivas/padrões v3.
  - [x] Preservar `#inscricoes`/`#perfil`, landmarks, foco e navegação.
  - [x] Cobrir conteúdo longo/ausente nas larguras alvo.

- [x] **3. Implementar estados e limites semânticos** (AC: 2, 3, 6)
  - [x] Distinguir loading/vazio/parcial/indisponível/sessão expirada/erro.
  - [x] Evitar inferência de pagamento, presença, conclusão ou progresso.
  - [x] Omitir funções sem contrato.

- [x] **4. Provar isolamento por papel e dados** (AC: 3, 4)
  - [x] Testar aluno válido, anônimo, admin/instrutor e acesso cruzado negado.
  - [x] Verificar que consultas/HTML/logs não expõem dados de outro usuário.
  - [x] Preservar logout/redirect e sessão SSR.

- [x] **5. Executar G2** (AC: 7, 8, 9)
  - [x] Rodar suites focadas, Axe, responsividade e gates técnicos.
  - [x] Revisar visualmente a adaptação do G0 e registrar divergências aceitas.
  - [x] Auditar bundle, diff/File List e exclusão da LP.

## Dev Notes

- `src/views/portal/StudentPortal.tsx` é o alvo de apresentação; não migrar camadas ou alterar contratos durante o reskin.
- O guard permanece em `app/aluno/layout.tsx`; autorização não pode depender apenas da navegação cliente.
- Âncoras `#inscricoes` e `#perfil` são parte do contrato de navegação.
- Recursos avançados de LMS estão no backlog separado do G0.

## Testing

1. **Unitário:** renderização de perfil/inscrições, estados completos, rótulos e ausência de funções não suportadas.
2. **Sessão/RBAC:** aluno válido, anônimo, papel incorreto, sessão expirada e acesso cruzado negado.
3. **Dados:** apenas registros do aluno; ausência/parcial/erro sem fallback fictício ou PII alheia.
4. **Navegação/a11y:** âncoras, foco, teclado, skip link, Axe, contraste e leitor de tela.
5. **Responsividade/perf:** 375/768/1440, zoom 200%, conteúdo longo e bundle sem módulos admin pesados.
6. **Guarda da LP:** diff/allowlist sem ler, importar ou navegar nos prefixos protegidos.
7. **Gates:** `git diff --check`, `npm run validate-design-system`, `npm run lint`, `npm run typecheck`, `npm run test:unit`, Playwright focado, `npm run build`, `npm run css:check` e `npm run bundle:check`.

## 🤖 CodeRabbit Integration

> **CodeRabbit Integration**: Disabled
>
> QA, UX e arquitetura validam adaptação, dados e papéis com os gates locais.

## File List inicial

### Criado nesta preparação

- `docs/stories/2026-10-08-epic22-story17-portal-aluno.md`

### Alvos previstos para a implementação da story

- `src/views/portal/StudentPortal.tsx`
- `app/aluno/page.tsx`
- `app/aluno/layout.tsx` — somente se necessário para preservar/aplicar o shell já aprovado, sem mover o guard ao cliente.
- Testes unitários/E2E diretamente correspondentes ao portal, sessão e isolamento de dados.

### Fora do File List e proibido

- `src/features/public/landing-pages/departamento-pessoal-do-zero/**`
- `app/lp/departamento-pessoal-do-zero/**`
- Novos recursos de LMS, APIs/schemas/RLS, produção e workflows de release.

## Definition of Done

- [x] Stories 22.9 e 22.11 concluídas e referenciadas.
- [x] AC1–AC9 evidenciados no mesmo SHA.
- [x] Inscrições, perfil, âncoras e estados reais preservados.
- [x] Acesso e dados isolados para o papel aluno.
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

- O portal do aluno preserva perfil, organização, inscrições, âncoras e estados reais, sem inferir pagamento, presença, conclusão ou recursos de LMS.
- A revisão cobriu 375/768/1440 px, reflow equivalente a 200%, Axe, teclado, foco e estados populado/vazio/indisponível/sessão expirada.
- Nenhum prefixo protegido foi lido, renderizado, testado ou capturado.

### File List

- `app/aluno/page.tsx`
- `src/views/portal/StudentPortal.tsx`
- `src/lib/supabase/portal-data.ts`
- `src/lib/supabase/portal-server.ts`
- `src/views/portal/Portals.stories.tsx`
- `src/__tests__/lib/portal-data.test.ts`
- `src/__tests__/views/portal/portals.test.tsx`
- `tests/storybook-portals-v3.spec.ts`
- `docs/stories/2026-10-08-epic22-story17-portal-aluno.md`

## QA Results

**PASS local / Ready for Review.** Portais: 12/12 unitários focados e 32/32 cenários de Storybook; o rerun integrado final teve 222/222 cenários e o E2E allowlisted 40/40. A evidência não afirma autenticação ou dados de produção. Zoom nativo e leitor de tela nativo não foram executados separadamente.

## Change Log

| Data | Versão | Descrição | Autor |
|---|---:|---|---|
| 2026-10-08 | 0.1 | Story formal criada para portal do aluno, adaptação G0, dados reais, âncoras e isolamento por papel. | @sm (River) |
| 2026-10-08 | 1.0 | Portal implementado e validado em G2/G3 local; story promovida a Ready for Review. | @dev / @qa (Codex) |
