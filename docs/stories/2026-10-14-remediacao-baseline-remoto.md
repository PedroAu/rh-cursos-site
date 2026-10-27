# Remediação dedicada do baseline remoto

## Status

Done — baseline remoto estabilizado, integrado e revalidado no release de 27/10/2026

## Contexto

O baseline de `origin/main` apresenta falhas de ambiente E2E, fixtures/baselines desatualizados e advisories críticos/altos na árvore de dependências. A remediação ocorre em worktree isolado, sem alterar o checkout original e sem push até confirmação humana final.

## Critérios de aceite

- [x] Supabase E2E isolado configurável de forma reproduzível, com trava explícita contra produção.
- [x] CRUD de cursos exercitado no ambiente isolado com evidência preservada.
- [x] Fixtures e baselines atualizados somente após confirmar o comportamento atual esperado.
- [x] Dependências críticas atualizadas ou mitigadas com testes de regressão documentados.
- [x] Typecheck, lint, unitários, E2E, visual, build, OpenAPI, segredos e auditoria de dependências repetidos.
- [x] Revisão automatizada executada; os cinco apontamentos não críticos foram tratados e submetidos a novo passe.
- [x] Push inicial executado após confirmação humana; falha cross-platform do patch foi reproduzida e corrigida antes de novo envio.
- [x] Flakes remotos de build e porta fixa do banco diagnosticados e estabilizados antes do deploy manual.

## Tarefas

- [x] Isolar o trabalho sobre o `origin/main` atual.
- [x] Configurar e resetar o Supabase local de teste.
- [x] Corrigir fixtures e baselines remotos.
- [x] Atualizar/mitigar dependências críticas.
- [x] Repetir gates e registrar resultados.
- [x] Preparar commit e solicitar confirmação de push.
- [x] Isolar o runner SQL em projeto temporário com portas livres e cleanup garantido.
- [x] Autohospedar as fontes do layout e eliminar o download de `next/font/google` que tornava o build Turbopack instável.

## Notas de segurança

- O alvo gravável deve ser `local` ou um project ref de teste diferente do project ref de produção.
- Credenciais E2E permanecem em `.env.e2e.local`, ignorado pelo Git e com modo `0600`.
- Um advisory mitigado por patch continua visível no `npm audit`; a evidência deve distinguir atualização oficial de mitigação local.

## Evidências

- Fechamento atual: o pipeline integral [40530109259](https://github.com/PedroAu/rh-cursos-site/actions/runs/40530109259) passou no mesmo conteúdo publicado; a revalidação local de 27/10 registrou 1.281 unitários, 538 testes de banco, 199 Playwright aprovados e build verde. Executado sobre o `package-lock.json` atual, `npm audit --audit-level=high` retornou `found 0 vulnerabilities`. Os advisories descritos abaixo pertencem ao baseline histórico anterior e não ao lockfile publicado atual.

- Instalação reproduzível: `npm ci` aplicou com sucesso os patches de `@opennextjs/cloudflare@1.20.11` e `braces@3.0.3`.
- Compatibilidade Linux: o primeiro pipeline remoto (`38665790952`) revelou erro de parsing no patch manual de `braces`; o patch foi regenerado pelo `patch-package@8.0.1` e validado em instalação limpa com Node 24/Debian, seguida de 47/47 regressões aprovadas.
- Baseline unitário: o segundo pipeline remoto (`38669605183`) passou instalação, smoke, banco, infraestrutura e performance, mas revelou uma expectativa legada de `window.location.assign`; o teste foi alinhado à navegação interna atual e passou em 15/15 casos focados e 1.099/1.099 testes com cobertura.
- Estabilidade remota: o pipeline `38676944748` reproduziu uma falha intermitente do parser de `next/font/google` no Turbopack e passou integralmente na repetição; o dispatch `38677633784` reproduziu o mesmo erro e uma colisão da porta fixa `54322`. As fontes passaram a ser autohospedadas e o teste SQL passou a usar projeto/portas temporários por execução.
- Revalidação pós-flake: o build Turbopack e o bundle OpenNext/Cloudflare passaram sem acesso ao Google Fonts; a instalação limpa reaplicou os dois patches; bundle, CSS, Lighthouse, OpenAPI, SAM, Secretlint, lint e typecheck permaneceram verdes.
- Dependências: `npm audit --omit=dev` retornou 0 críticas e 4 altas, todas propagadas pelo advisory `GHSA-vfj7-8cjw-p6xm` de `braces`; a mitigação local limita profundidade e ciclos e passou em 47/47 regressões. A auditoria completa apresenta 9 altas pelo mesmo encadeamento.
- Unitários/cobertura: 128 arquivos e 1.099 testes aprovados; cobertura global de 67,67% statements, 59,06% branches, 65,51% functions e 70,84% lines.
- CRUD administrativo: 10/10 cenários aprovados no Supabase local isolado, incluindo create/read/update/delete de cursos e a regra de exclusão de inscrição.
- E2E completo: 195 aprovados, 223 skips declarados e 0 falhas em 418 casos; acessibilidade, teclado, contraste e snapshots visuais incluídos.
- Banco: 27 arquivos e 442 testes SQL aprovados, mais os três testes de concorrência sem overbooking ou duplicidade.
- Infraestrutura: IMAP collector 5 arquivos/16 testes; sales reactivation 6 arquivos/54 testes; builds, smoke de carga, SAM 1.166.2 e `cfn-lint` 1.57.1 aprovados.
- Build: Next.js 16.4.1 e OpenNext/Workers aprovados; compile 2,6s/30s, wall 9,1s/120s, JS gzip 739,4 KB/1.000 KB, maior chunk 143,5 KB/175 KB e CSS gzip 21,1 KB/30 KB.
- API: lint, geração e drift OpenAPI aprovados, com 23 rotas reconciliadas.
- Segurança: Secretlint aprovou todos os arquivos alterados; `.env.e2e.local` permanece ignorado e com modo `0600`.
- Lighthouse: assertions aprovadas; somente o SEO de `/login` ficou em 0,69, um aviso não bloqueante previsto pela configuração.
- CodeRabbit: o passe original retornou 2 triviais e 3 menores, todos tratados; o passe desta estabilização trouxe 2 melhorias menores de diagnóstico/cleanup, também tratadas. A confirmação automática subsequente expirou no serviço externo; lint e a suíte SQL completa passaram depois dos ajustes.
- Logs pós-remediação: `full-test-post-flake-fix.log` (`SHA-256 1a9817ad165f8c3c366da953f52650aca62f144c1cf4319942893b2dc4e34311`) e `admin-crud-post-flake-fix.log` (`SHA-256 1d18345c725e4a338def2708a8a16931b877f017a4422fd0a1f057d89bc4ee5b`) preservados em `outputs/remediacao-baseline-2026-10-14/` fora do Git.

## Arquivos

- `scripts/configure-e2e-supabase.mjs`
- `scripts/test-db.mjs`
- `scripts/check-build-time.mjs`
- `app/layout.tsx`
- `src/__tests__/scripts/configure-e2e-supabase.test.ts`
- `next.config.mjs`
- `package.json`
- `package-lock.json`
- `patches/`
- `supabase/seed.sql`
- `vendor/dependency-security.test.cjs`
- `src/lib/public-test-baseline.ts`
- `src/views/public/CourseCheckout.tsx`
- `src/views/public/CourseDetail.tsx`
- `tests/admin-crud.spec.ts`
- `tests/epic14-mantine-removal.smoke.spec.ts`
- `tests/epic5-search-motion.spec.ts`
- `tests/helpers/integration-env.ts`
- `tests/smoke-crawl.spec.ts`
- `tests/ui-governance.spec.ts-snapshots/`
- `tests/visual.baseline.spec.ts`
- `public/api-docs.html`
- `docs/stories/index.md`
