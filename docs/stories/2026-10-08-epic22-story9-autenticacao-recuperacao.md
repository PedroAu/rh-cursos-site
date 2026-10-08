---
status: Ready for Review
epic: 22
story: "22.9"
title: "Autenticação e recuperação na identidade RH"
---

# Story 22.9 — Autenticação e recuperação na identidade RH

## Status

**Ready for Review — implementação e G2 concluídos localmente; publicação não executada.**

## Executor Assignment

```yaml
executor: "@dev"
quality_gate: "@architect"
quality_gate_tools:
  - revisão de sessão SSR, RBAC e next seguro
  - testes de login, confirmação e recuperação
  - Axe, lint, typecheck, unit, E2E e build
```

**Apoio:** `@qa` para papéis/erros/acesso cruzado e `@ux-design-expert` para formulários, foco e mensagens.

## Story

**Como** aluno, instrutor ou administrador,
**quero** autenticar, confirmar minha sessão e recuperar minha senha em telas coerentes com a marca,
**para** chegar ao destino permitido com feedback seguro em todos os estados.

## Contexto e valor

Esta story cobre `/login`, `/recuperar-senha` e `/auth/confirm` dentro de `BarePageShell`. Ela aplica a adaptação aprovada no G0 sem alterar Supabase Auth, endpoints, sessão SSR, MFA, papéis ou redirects. Aparência não pode conceder acesso nem mascarar falha/expiração.

## Dependências e fontes

- **Bloqueante:** Stories 22.0 e 22.2 concluídas; G0/G1 aprovados.
- Adaptação de login/recuperação/confirmação: [`docs/design-system/decisoes-e-equivalencia-identidade-rh.md`](../design-system/decisoes-e-equivalencia-identidade-rh.md).
- Rotas e V4/V6: [`docs/design-system/matriz-superficies-identidade-rh.md`](../design-system/matriz-superficies-identidade-rh.md).
- Shell, forms e a11y: [`docs/design-system/DESIGN.md`](../design-system/DESIGN.md).
- Contratos de acesso e gates: [`docs/architecture/plano-implementacao-identidade-rh-2026-10.md`](../architecture/plano-implementacao-identidade-rh-2026-10.md).

## Acceptance Criteria

1. **Login por papel preservado**
   - Campos, validação, loading, credencial inválida, rede/serviço, MFA quando aplicável e mensagens existentes continuam íntegros.
   - Sessão válida redireciona ao destino permitido por papel; anônimo permanece no fluxo; acesso cruzado é negado no servidor/API.
   - A UI não usa ocultação de link como substituto de guard, RBAC ou RLS.

2. **Destino `next` seguro**
   - `next` interno válido é preservado; URL externa, esquema perigoso ou destino incompatível com o papel é rejeitado/fallback seguro.
   - Query/status atuais sobrevivem ao reskin e não criam open redirect ou loop.
   - Reload, back/forward, sessão expirada e logout/novo login mantêm comportamento vigente.

3. **Recuperação completa**
   - Pedido de link, resposta que não revela existência da conta, sessão de recuperação e atualização de senha preservam contratos e validações.
   - Link inválido/expirado, senhas divergentes/fracas, rede e sessão ausente exibem erro acionável sem vazar dados.
   - Sucesso de atualização só aparece após resposta real e leva ao login/destino vigente.

4. **Confirmação de autenticação**
   - `/auth/confirm` tem estados processando, sucesso/redirecionamento e erro/link inválido ou expirado, com live region adequada.
   - Parâmetros necessários e chamada/redirect existentes permanecem intactos; falha não simula sessão.
   - Foco e ação de recuperação/retorno são claros em cada estado.

5. **Identidade, formulário e a11y**
   - `BarePageShell` usa card 400–440 px no desktop e largura fluida no mobile, Open Sans/tokens v3 e lockup positivo, sem foto não autorizada.
   - Ordem marca → contexto → H1 → instrução → campos → ação → recuperação/retorno é preservada.
   - Teclado, autofill/autocomplete, password manager, labels, error association, foco visível, live regions, 375/768/1440, zoom 200% e Axe A/AA passam.

6. **Segurança, privacidade e regressão**
   - Nenhuma credencial, token, e-mail ou resposta sensível entra em log, fixture visual ou screenshot.
   - `route-auth`, `login-errors`, `password-recovery` e units de sessão/recuperação passam para anônimo e todos os papéis.
   - APIs, cookies, sessão SSR, schema/RLS, MFA e política de senha não mudam nesta story.
   - A LP protegida fica fora de leitura, testes e capturas; sem push/deploy/publicação.

## Tasks / Subtasks

- [x] **1. Fixar baseline de auth e ameaças** (AC: 1, 2, 3, 4, 6)
  - [x] Mapear estados, endpoints, parâmetros, sessão SSR, papéis e redirects atuais.
  - [x] Definir matriz anônimo/admin/aluno/instrutor, `next` válido/inválido e sessão expirada.
- [x] **2. Migrar login e recuperação para v3** (AC: 1, 2, 3, 5)
  - [x] Aplicar BarePageShell/primitivas aprovadas mantendo forms controlados e autofill.
  - [x] Preservar mensagens, loading, falha, retorno e privacidade.
- [x] **3. Implementar estados visuais de confirmação** (AC: 4, 5)
  - [x] Adaptar processando/sucesso/erro com live region e foco.
  - [x] Manter parâmetros/chamada/redirect do App Router.
- [x] **4. Executar G2 de acesso** (AC: 2, 5, 6)
  - [x] Rodar units e E2E de auth/recovery allowlisted por papel/acesso cruzado.
  - [x] Validar teclado/autofill/Axe/responsive, build, budgets e escopo protegido.

## Dev Notes

### Regras técnicas extraídas das fontes

- Guards em layouts/servidor e autorização API permanecem fontes de acesso; UI só apresenta.
- `next` aceita apenas destino interno seguro conforme helper/teste atual.
- Recuperação usa endpoints existentes em `app/api/auth/password-recovery/*` e helper `src/lib/password-recovery.ts`; redesign não troca protocolo.
- `/login` e `/recuperar-senha` continuam `noindex` conforme metadata existente.

### Project Structure Notes

- `app/login/page.tsx`/layout e `app/recuperar-senha/` mantêm composição/metadata.
- `app/auth/confirm/page.tsx` preserva lógica local ao App Router; features em `src/features/public/{login,password-recovery}` tratam apresentação.

## Testing

1. **Unitário:** login/status, `next`, session routing, recovery request/update e confirmação.
2. **E2E:** anônimo, admin/aluno/instrutor, acesso cruzado, sessão expirada, credencial inválida, recovery/link expirado.
3. **Segurança:** open redirect, enumeração de conta, logs/PII, token inválido e guard server/API.
4. **A11y/visual:** autofill, teclado, foco/live regions, 375/768/1440, zoom e Axe.
5. **Gates:** DS, lint, typecheck, unit, build, CSS/bundle e specs focadas allowlisted.

## 🤖 CodeRabbit Integration

> **CodeRabbit Integration**: Disabled
>
> A validação será feita por arquitetura, QA, UX e gates locais porque a integração não está habilitada.

## File List inicial

### Criado nesta preparação

- `docs/stories/2026-10-08-epic22-story9-autenticacao-recuperacao.md`

### Alvos previstos para a implementação da story

- `app/login/page.tsx`, `app/login/layout.tsx`
- `app/recuperar-senha/page.tsx`, `app/recuperar-senha/layout.tsx`
- `app/auth/confirm/page.tsx`
- `src/features/public/login/login-page.tsx`
- `src/features/public/password-recovery/password-recovery-page.tsx`
- Implementações reais correspondentes em `src/views/public/`
- Units de login/password/session e `tests/route-auth.spec.ts`, `tests/login-errors.spec.ts`, `tests/password-recovery.e2e.spec.ts`

### Fora do File List e proibido

- Prefixos protegidos da LP; APIs/auth helpers salvo correção regressiva indispensável e explicitamente justificada; schema/RLS; portais/admin; release.

## Definition of Done

- [x] Stories 22.0/22.2 e G0/G1 referenciados.
- [x] AC1–AC6 evidenciados no mesmo SHA.
- [x] Login, `next`, recovery e confirmação passam em estados felizes/não felizes.
- [x] Anônimo/papéis/acesso cruzado e sessão SSR preservados.
- [x] A11y, privacy, noindex, responsive e build aprovados.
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

- Login, recuperação e confirmação preservam papéis, `next` seguro, sessão SSR, mensagens distintas e remoção de token sensível da URL.
- O G2 de superfície e o G3 integrado foram concluídos sobre o candidato manifestado, sem acessar os prefixos protegidos e sem ação remota.

### File List

- `app/api/auth/password-recovery/route.ts`
- `app/auth/confirm/page.tsx`
- `src/lib/password-recovery.ts`
- `src/views/public/Login.tsx`
- `src/views/public/PasswordRecovery.tsx`
- `src/__tests__/lib/password-recovery.test.ts`
- `src/__tests__/views/public/auth-confirm.test.tsx`
- `src/__tests__/views/public/login-page.test.tsx`
- `src/__tests__/views/public/password-recovery.test.tsx`
- `docs/stories/2026-10-08-epic22-story9-autenticacao-recuperacao.md`

## QA Results

**PASS local / Ready for Review.** A revisão de superfície está em `docs/qa/epic22-public-portals-visual-review-2026-10-08.md`; o fechamento integrado está em `docs/qa/epic22-g3-identidade-rh.md`. Build, budgets, E2E, Storybook, Axe, responsividade e contratos aplicáveis passaram. Zoom nativo e leitor de tela nativo não foram executados separadamente; o gate registrou reflow equivalente a 200%, sem declarar certificação WCAG ou release.

## Change Log

| Data | Versão | Descrição | Autor |
|---|---:|---|---|
| 2026-10-08 | 0.1 | Story formal criada para auth/recovery v3 com sessão SSR, papéis, next seguro e estados completos. | @sm (River) |
| 2026-10-08 | 1.0 | Implementação, G2 e regressão integrada concluídos localmente; story promovida a Ready for Review. | @dev / @qa (Codex) |
