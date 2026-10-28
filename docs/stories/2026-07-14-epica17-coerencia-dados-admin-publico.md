# Épica 17 — Coerência de dados: Banco → Admin → Páginas Públicas

**Status:** Deferred — D3/D4 e as expansões restantes das fases 2/3 permanecem diferidas.
**Origem:** Auditoria de 2026-07-14 (análise completa schema/migrations × `admin-resource-configs.tsx` × páginas públicas)
**Objetivo:** Eliminar copy hardcoded que contradiz os dados reais, dar ao admin controle sobre todo conteúdo exibido ao público e remover campos de formulário sem efeito.

A Fase 1 foi implementada em 17.1/17.2/17.3/17.4/17.5; a auditoria remota somente leitura de 17.12 foi concluída. As 17.6, 17.8, 17.10 e 17.11 foram promovidas a produção em 28/10/2026 e D1/D2 foram resolvidas. O incremento independente de categorias da 17.9 está concluído no candidato posterior à release; a imagem permanece bloqueada por D4.

---

## Decisões de produto e disposição atual

> Constitution Art. IV (No Invention): estas decisões devem ser tomadas por @po/@architect **antes** do sprint, não pelo @dev durante a implementação.

| # | Decisão | Disposição | Estado |
|---|---|---|---|
| D1 | `featuredCourseIds`: remover do form ou persistir + exibir "Cursos relacionados"? | removido do formulário, tipo, mappers e fixtures; pode voltar como feature futura | ✅ Resolvida |
| D2 | Categorias múltiplas: banco vira jsonb ou form vira select único? | `text[]` autoritativo, com `categoria` legada sincronizada por trigger e formulário multi-valor | ✅ Resolvida pelo ADR015-F3 |
| D3 | Depoimentos: alterar `avaliacao` ou criar tabela `depoimento` dedicada? | recomendada tabela dedicada com consentimento e auditoria | 🔒 Pendente |
| D4 | Imagem do blog: usar nos cards públicos ou remover do form? | recomendada exibição nos cards com fallback acessível | 🔒 Pendente |

---

## Fase 1 — Correções de coerência (o que engana o usuário hoje)

> Prioridade máxima. Site em produção desde 02/07 — **1 PR por story**, com regeneração de baseline isolada por PR (nunca em lote).

### Story 17.1 — ✅ Done (2026-07-15, commit `92f6a8b`) — Blog: "Em alta" com títulos trocados
- **Problema:** `trendingEditorial` em `src/views/public/Blog.tsx:35-60` exibe títulos hardcoded que não correspondem aos posts dos slugs linkados (usuário clica num título e abre outro artigo).
- **Solução:** manter apenas a lista de slugs curados e derivar título/categoria/tempo de leitura do post real em `blogPosts`; slugs sem post publicado somem da lista.
- **AC:** cada item de "Em alta" mostra o título real do post de destino; nenhum item aponta para post inexistente ou não publicado.

### Story 17.2 — ✅ Done (2026-07-15, commit `a992597`) — CourseDetail: depoimento fabricado e métricas inventadas
- **Problema:** fallback "Mariana Ferreira / Prefeitura de Campinas" (`CourseDetail.tsx:162-170`) é depoimento inventado exibido como real; `rating: 4.8` hardcoded para curso novo (`app-store.tsx:1179`); chip "Avaliação média X/5" e "N alunos" exibem 0/valores fictícios; "N turmas ministradas" conta turmas abertas.
- **Solução:**
  - Ocultar a seção de depoimento quando não houver depoimento real (override ou `avaliacao` do curso).
  - Remover o default `4.8`; ocultar chips de rating/alunos quando `rating === 0` ou `studentsCount === 0`.
  - Corrigir copy do chip para "N turmas abertas" (ou trocar o dado).
- **Dependência de decisão (R1 do gate QA):** definir o schema alvo de 17.7 **antes** de mergear esta story, ou aceitar formalmente no PR a janela de inconsistência (seção de depoimento some no detalhe e retorna na Fase 2, enquanto a Home mantém os hardcoded).
- **AC:** nenhuma métrica ou depoimento exibido sem dado real por trás; sem regressão visual não intencional nos baselines de curso-detalhe.

### Story 17.3 — ✅ Done (2026-07-15, commit `92f6a8b`, landed together with 17.1) — Preço da turma: "R$ 0,00" no catálogo
- **Problema:** form de turma não tem campo preço → `preco_turma = 0`; `Courses.tsx:107` usa `trainingClass?.price ?? course.price` (`??` não trata 0) e pode exibir "a partir de R$ 0,00". Agenda usa `||` — tratamento divergente.
- **Solução:** adicionar campo "Preço da turma (R$)" (opcional, hint "vazio = preço do curso") no form de turmas; unificar resolução de preço num helper (`price > 0 ? price : course.price`) usado por Courses e Agenda.
- **AC:**
  - Catálogo e agenda nunca exibem R$ 0,00 quando o curso tem preço; admin consegue definir preço por turma.
  - **Quando `preco_turma` e `preco_base` forem ambos 0** (curso "sob consulta"), exibir "Sob consulta" — nunca valor monetário zero.

### Story 17.4 — ✅ Done (2026-07-15, commit `7768972`) — Trilha desatualizada ao editar curso
- **Problema:** edição de curso faz spread do curso antigo e o form só envia `pathId`; `trilha_nome` antigo é re-persistido (`app-store.tsx:1141-1147` + `admin-mappers.ts:128`). Breadcrumb/badge públicos mostram trilha errada.
- **Solução (obrigatória, não alternativa):** derivar `trilha_nome` a partir de `trilha_id` **no edge function** (`admin-resources` / `admin-mappers.ts`) e parar de confiar no payload do cliente — qualquer outro caminho de escrita (seeds, scripts, clients futuros) reintroduziria o bug. Avaliar com @architect a eliminação da coluna `trilha_nome` em favor de join com `trilha` (follow-up aceitável).
- **AC:** trocar a trilha no admin reflete imediatamente no breadcrumb e badge do curso público; nenhum caminho de escrita consegue persistir `trilha_nome` inconsistente com `trilha_id`.

### Story 17.5 — ✅ Done (2026-07-15, commit `fd9be06`) — Lead: telefone falso "(61) 90000-0000"
- **Problema:** `admin-resource-configs.tsx:903,920` grava número inventado quando o campo fica vazio.
- **Solução:** permitir telefone vazio (coluna `lead.telefone` é nullable); exibir "—" nas listagens.
- **AC:** nenhum dado fabricado gravado no CRM.

### Story 17.12 — 🟡 Auditoria remota concluída; revisão comercial de preço pendente — Remediação de dados já gravados em produção *(gate QA C1)*

> A auditoria somente leitura foi executada em produção em 27/10/2026, dentro de transação `READ ONLY`, e está registrada em [`epic17-production-data-audit-2026-10-27.md`](../qa/epic17-production-data-audit-2026-10-27.md). Nenhuma migration de limpeza ou outra mutação foi executada.
- **Problema:** corrigir o código não conserta o que já foi persistido desde o go-live: leads com telefone `(61) 90000-0000`, cursos com `rating = 4.8` fabricado sem nenhuma avaliação real, turmas com `preco_turma = 0` sem intenção.
- **Solução:** migração de limpeza idempotente, com critérios **conservadores**:
  - `lead.telefone = '(61) 90000-0000'` → `null`;
  - `curso.rating = 4.8` → `0` **somente** se o curso não tiver nenhuma linha em `avaliacao`;
  - `preco_turma = 0`: **não alterar automaticamente** — gerar relatório para revisão manual do admin (pode ser intencional após 17.3).
- **Dependências:** executar **depois** de 17.2/17.3/17.5 mergeadas (senão o código regrava os valores).
- **AC:** migração idempotente (re-execução não altera nada); relatório de linhas afetadas anexado ao PR; nenhum dado legítimo alterado (amostragem validada por @data-engineer).
- **Resultado atual:** 0 leads com telefone placeholder; 0 cursos com `rating = 4.8` sem avaliação; 2 turmas com preço zero e preço-base positivo; 0 turmas com preço da turma e do curso iguais a zero. Como não há linha elegível para as correções automáticas, uma migration seria no-op. As duas turmas foram relatadas sem PII e preservadas para decisão comercial.

---

## Fase 2 — Admin para conteúdo público hoje inacessível

### Story 17.6 — ✅ Done — CRUD de `curso_public_content`

> A tabela, RLS e leitura pública já existiam na migration `20260710000000`; não foi necessária nova alteração de schema. A implementação completa o caminho de escrita autenticado sobre o contrato existente.
- **Problema:** hero subtitle, highlights, FAQ, sidebar, CTA corporativo e depoimento override do detalhe do curso não têm tela — só editáveis via SQL (seed da migration `20260710`).
- **Solução implementada:** novo resource `coursePublicContent` no `admin-resources`, ação dedicada no store e editor em `/admin/paginas`. O mapper de leitura existente continua canônico; a escrita converte o payload validado diretamente para as colunas da tabela. O form cobre Hero, Destaques (array de título/descrição), FAQ (array pergunta/resposta), Sidebar (labels), CTA corporativo, Depoimento override e Publicado.
- **Segurança (gate QA C3 — obrigatório):**
  - Validação de shape e tamanho dos payloads jsonb **no servidor** (não confiar no form): limites de itens e de comprimento por campo;
  - `primaryHref`/`secondaryHref` restritos a paths relativos ou allowlist de domínios — conteúdo é renderizado no site público;
  - Novo resource coberto pelo `admin_audit_log`;
  - Cobertura de autorização para o resource em `functions-auth-rollout-route.test.ts` (anônimo, autenticado sem role admin e admin).
- **AC:**
  - Admin edita a copy do detalhe de qualquer curso sem SQL;
  - Conteúdo com `published = false` reproduz **exatamente** o comportamento atual de fallback (teste de regressão explícito comparando com snapshot pré-mudança);
  - Payload jsonb malformado ou href externo fora da allowlist é rejeitado com 400 (teste de integração);
  - Testes do editor dedicado, store, autorização, allowlist e contrato HTTP atualizados.
- **Implementação atual:** editor dedicado em `/admin/paginas` (em vez de encaixar JSON editorial no formulário genérico), ações administrativas de listagem/upsert no store e resource `coursePublicContent` na Edge Function. A leitura admin inclui rascunhos com `published = false`; rascunhos locais são preservados e conflitos remotos exigem descarte explícito. O servidor aplica concorrência otimista por `updated_at` e responde 409 a gravações obsoletas. A validação server-side limita shape, itens, comprimentos e payload total a 7.500 bytes; links aceitam apenas paths relativos ou HTTPS em `rhcursos.com.br`; toda escrita entra em `admin_audit_log`.
- **Evidência:**
  - `admin-pages-page.test.tsx`: edição, persistência e bloqueio de JSON inválido;
  - `app-store.test.ts`: payload e ID canônico retornado pelo banco;
  - `course-public-content-validation.test.ts`: allowlist de hrefs seguros e bloqueio de destinos externos/protocolos perigosos;
  - `functions-auth-rollout-route.test.ts`: anon 401, role não-admin 403 e admin encaminhado com identidade SSR;
  - `api-contract.spec.ts`: payload com href externo rejeitado com HTTP 400 no ambiente integrado;
  - `rh-cursos-api.test.ts`: conteúdo `published = false` é excluído do catálogo público, preservando o fallback anterior do detalhe.
- **Adaptação arquitetural:** o editor não usa `admin-resource-configs.tsx` nem mapper client-side novo; por isso a cobertura foi colocada no componente dedicado, store e validação Edge, sem testes artificiais em módulos que não participam do fluxo. O teste existente em `rh-cursos-api.test.ts` já cobre explicitamente o filtro de `published = false` e permaneceu verde na suíte integral.

#### File List — Story 17.6

- `src/features/admin/pages/admin-pages-page.tsx`
- `src/lib/app-store.tsx`
- `src/lib/contexts/course-context.tsx`
- `src/lib/supabase/mappers.ts`
- `src/lib/validation.ts`
- `src/types/index.ts`
- `tsconfig.json`
- `vitest.config.ts`
- `supabase/functions/admin-resources/index.ts`
- `supabase/functions/_shared/admin-validation.ts`
- `supabase/functions/_shared/course-public-content-validation.ts`
- `src/__tests__/features/admin-pages/admin-pages-page.test.tsx`
- `src/__tests__/lib/app-store.test.ts`
- `src/__tests__/lib/mappers.test.ts`
- `src/__tests__/supabase/course-public-content-validation.test.ts`
- `src/__tests__/app/api/functions-auth-rollout-route.test.ts`
- `tests/api-contract.spec.ts`
- `tests/epic15-blog-pages.spec.ts`

### Story 17.7 — 🔒 Bloqueada por D3 (decisão de produto pendente) — Depoimentos gerenciáveis
- **Problema:** `avaliacao` não guarda nome/cargo/órgão (`mapAssessmentToTestimonial` anonimiza tudo para "Aluno RH Cursos"); Home usa 3 depoimentos hardcoded; matching por título de curso é frágil.
- **Solução:**
  - Migração conforme decisão D3 (alterar `avaliacao` ou tabela `depoimento`), incluindo `nome_publico`, `cargo`, `organizacao`;
  - **LGPD (gate QA C2 — obrigatório):** campos `consentimento_publicacao boolean not null default false` + `consentimento_em timestamptz`; o público **só** exibe registros com consentimento registrado;
  - CRUD no admin (novo ResourceKey "testimonials");
  - Home consome depoimentos marcados como públicos; CourseDetail faz matching por `curso_id`, não por título.
- **Pré-requisito editorial:** verificar se os 3 depoimentos hardcoded da Home (CIAMA, TRF1, CBTU) têm **autorização real documentada** — se sim, viram seed com consentimento registrado; se não, são removidos (não migrados).
- **Riscos de migração:** tabela com histórico de recursão RLS (`20260707144500_fix_aluno_rls_recursion.sql`) — rodar `*validate-migrations` + teste de RLS para anon/authenticated/admin antes do merge.
- **AC:** depoimentos da Home e do detalhe vêm do banco; nenhum depoimento sem consentimento aparece publicamente (teste de RLS/filtro); zero depoimentos fabricados no código.

---

## Fase 3 — Campos mortos ou enganosos no admin

### Story 17.8 — ✅ Done — Curso: campos sem efeito
Tabela de decisão por campo (AC = cada linha verificada por teste indicado):

| Campo | Situação atual | Decisão | Efeito observável | Teste |
|---|---|---|---|---|
| `featuredCourseIds` | Removido do formulário, tipo, mappers e fixtures | D1 concluída por remoção | Nenhum campo capturado e descartado | `admin-polish.spec.ts` + typecheck |
| `categories` (array) | `curso.categorias text[]` autoritativo; `categoria` acompanha o primeiro item por trigger | D2 concluída pelo ADR015-F3 | Round-trip multi-valor coberto no banco e nos mappers | `adr015-f3-curso-categorias.test.sql` + `mappers.test.ts` |
| `featured`/`destaque` | Persiste e o `CourseCard` exibe o selo de destaque | Manter | Curso destacado possui tratamento observável | `mappers.test.ts` + jornadas administrativas |
| Carga horária | `durationHours` numérico é separado de `durationLabel` | Manter contrato separado | Formulário e detalhe usam horas sem concatenar intervalos textuais | `admin-resource-configs.test.ts` + typecheck |

### Story 17.9 — Categorias concluídas no candidato; imagem bloqueada por D4
- ✅ Filtro público derivado dinamicamente das categorias que possuem post publicado.
- ✅ Categoria recebida do banco preservada literalmente e filtrável; removido o fallback silencioso para `Tecnologia`.
- Imagem do post: aplicar decisão D4.
- **AC:** categoria escolhida no admin é a exibida e filtrável no blog; categoria desconhecida nunca é reclassificada silenciosamente.
- **Evidência do candidato posterior à release de 28/10:** `Blog.tsx` deriva chips dos posts publicados e compara a categoria exata; `mapBlogPost` preserva valores editoriais novos. `blog.test.tsx` cobre ausência de chips sem post, categoria nova e filtro exato; `mappers.test.ts` cobre a remoção da reclassificação. Testes focados, typecheck, lint e build verdes. A release de 28/10 concluiu a Story 17.11; este incremento posterior de categorias ainda depende de seu próprio fluxo de release. D4 continua pendente.

#### File List — Story 17.9 (incremento de categorias)

- `src/views/public/Blog.tsx`
- `src/lib/supabase/mappers.ts`
- `src/types/index.ts`
- `src/__tests__/views/public/blog.test.tsx`
- `src/__tests__/lib/mappers.test.ts`
- `docs/stories/2026-07-14-epica17-coerencia-dados-admin-publico.md`
- `docs/stories/index.md`

---

## Fase 4 — Copy dinâmica nas páginas institucionais

### Story 17.10 — ✅ Done — Home: números e curadoria reais
- Stats "+18 anos / +320 turmas / 96%" e "Quase 80 cursos em 6 trilhas": derivar do banco o que for derivável e centralizar o restante em `src/lib/company.ts`.
- **Fonte de verdade por número (AC reescrito — gate QA):**

| Número exibido | Fonte de verdade | Verificação |
|---|---|---|
| Anos de atuação | Derivado de `company.foundedYear` (2007) vs ano corrente | Teste unitário: badge "desde 2007" e stat de anos nunca divergem |
| Nº de cursos / trilhas | Contagem de cursos com status público / trilhas ativas no store | Teste unitário comparando stat renderizado × contagem do store |
| Turmas realizadas, % recomendação | Constante revisada em `company.ts` (não derivável hoje) | Valor único referenciado; sem literal duplicado em views |

- **AC:** cada número da Home tem fonte de verdade única; teste falha se algum literal divergir da fonte.
- **Evidência atual:** `Home.tsx` deriva anos com `getCompanyYears()`, conta cursos/trilhas do store e lê turmas realizadas/recomendação exclusivamente de `company.reportedMetrics`. `company.test.ts`, `home.test.tsx` e `seo-indexability-contract.test.ts` cobrem origem única, catálogo vazio e ausência dos literais antigos.

### Story 17.11 — ✅ Done e publicada — Blog: curadoria via dados
- Substituir `curatedFeaturedSlug`/`curatedGridSlugs` fixos por flag `destaque`/`ordem_curadoria` em `post_blog` (migração + campo no form) com fallback para "mais recentes".
- Remover o "14.133" decorativo fixo do card de destaque (ou derivar da categoria).
- **AC:** post novo publicado no admin aparece no blog sem deploy.
- **Implementação:** a migration aditiva `20261027130000_blog_curation_fields.sql` cria `destaque` e `ordem_curadoria` (1–999), constraint, índice parcial para posts publicados e atualiza o RPC atômico sem ampliar privilégios. O editor administrativo persiste ambos os campos, rejeita ordem inválida antes da rede e mantém o fallback por data. A página pública ordena por destaque, depois ordem editorial e, na ausência de curadoria, pela publicação mais recente.
- **Compatibilidade de rollout:** a leitura mantém allowlist explícita de colunas e recua apenas para a projeção anterior quando Postgres/PostgREST informa que uma das duas colunas aditivas ainda não existe. Isso permite build antes da migration sem expor `select *`; após a migration, os campos entram automaticamente.
- **Ordem de promoção:** o pipeline foi travado em migration → Edge Functions → frontend. Assim o editor só começa a enviar `featured`/`curationOrder` depois que o RPC e as colunas já estão disponíveis; deploy apenas de frontend continua possível quando Functions não mudam.
- **Evidência:** 1.337 testes unitários em 149 arquivos; `npm run test:db` com 30 arquivos/548 testes pgTAP e quatro cenários concorrentes; lint/typecheck/build verdes; `epic15-blog-pages.spec.ts` 3/3. A primeira tentativa de build falhou de forma útil contra o schema remoto anterior (`42703`) e a compatibilidade foi corrigida antes do candidato final.
- **Gate remoto concluído em 28/10/2026:** migration `20261027130000`, Edge Function e frontend publicados pelo [run 40705294978](https://github.com/PedroAu/rh-cursos-site/actions/runs/40705294978). O estado pós-deploy está em [`../qa/release-production-2026-10-28.md`](../qa/release-production-2026-10-28.md).

#### File List — Story 17.11

- `supabase/migrations/20261027130000_blog_curation_fields.sql`
- `supabase/functions/_shared/admin-validation.ts`
- `supabase/functions/_shared/admin-mappers.ts`
- `supabase/functions/admin-resources/index.ts`
- `src/features/admin/blog/admin-blog-editor.tsx`
- `src/lib/app-store.tsx`
- `src/lib/supabase/database.types.ts`
- `src/lib/supabase/mappers.ts`
- `src/lib/supabase/rh-cursos-api.ts`
- `src/lib/supabase/schemas.ts`
- `src/types/index.ts`
- `src/views/public/Blog.tsx`
- `.github/workflows/production-pipeline.yml`
- `src/__tests__/features/admin-blog.test.tsx`
- `src/__tests__/lib/admin-mappers.test.ts`
- `src/__tests__/lib/mappers.test.ts`
- `src/__tests__/lib/rh-cursos-api.test.ts`
- `src/__tests__/lib/schemas.test.ts`
- `src/__tests__/views/public/blog.test.tsx`
- `src/__tests__/supabase/blog-curation-migration.test.ts`
- `src/__tests__/ci/production-migrations-workflow.test.ts`
- `src/__tests__/ci/production-workflow.test.ts`
- `src/__tests__/lib/seo-indexability-contract.test.ts`
- `supabase/tests/database/blog-editorial-architecture.test.sql`
- `supabase/tests/database/security-editorial-auth.test.sql`

---

## Sequência e dependências

```
Elicitação D3–D4 (@po/@architect) ─── antes do sprint restante; D1–D2 já resolvidas
Fase 1: 17.1–17.5 independentes (1 PR cada) → auditoria 17.12 concluída; 2 preços aguardam revisão
        17.2 requer decisão sobre R1 (schema de 17.7 definido OU janela aceita no PR)
Fase 2: 17.6 concluída | 17.7 → decisão D3 + migração antes do CRUD; Home depende de 17.7
Fase 3: 17.8 concluída | 17.9 parcialmente bloqueada por D4
Fase 4: 17.10 e 17.11 concluídas e promovidas em 28/10/2026
```

## Gates de qualidade (todas as stories)

- `npm run lint` + `npm run typecheck` verdes
- Testes unitários atualizados (`admin-mappers.test.ts`, `admin-resource-configs.test.ts`, `course-detail.test.tsx`)
- E2E `public-journeys.spec.ts` verde; **`route-auth.spec.ts` obrigatório para novos recursos admin (17.6/17.7)**
- Baselines visuais regenerados **por story, em PR isolado, com revisão manual** — nunca em lote
- Migrações novas idempotentes (`if not exists`) e compatíveis com o seed baseline de 2026-07-13; `*validate-migrations` para 17.7 e 17.12
- **Gate de CI medindo tamanho gzip do Worker (< 3 MiB, plano Free Cloudflare)** — obrigatório nos PRs de 17.6/17.7, não verificação manual

## Riscos

| Risco | Prob × Impacto | Mitigação |
|---|---|---|
| Janela de inconsistência visual entre 17.2 e 17.7 (depoimentos somem e voltam) | Média × Médio | Decidir schema de 17.7 antes de mergear 17.2, ou aceitar formalmente no PR |
| Curso e turma ambos com preço 0 exibindo "R$ 0,00" | Baixa × Alto | AC "Sob consulta" na 17.3 |
| Migração em `avaliacao` conflitar com RLS existente | Média × Alto | `*validate-migrations` + testes RLS anon/authenticated/admin (17.7) |
| Invalidação em massa dos 13 baselines visuais | Alta × Médio | 1 PR por story; regeneração isolada com revisão manual |
| Worker > 3 MiB gzip com novas telas de admin | Média × Alto (deploy falha) | Gate de CI automatizado no pipeline |
| Limpeza de dados (17.12) alterar registro legítimo | Baixa × Alto | Critérios conservadores; relatório prévio; amostragem por @data-engineer |
| Publicação de dado pessoal sem base legal (17.7) | Média × Alto (reputacional/LGPD) | Consentimento obrigatório no schema + filtro público; auditoria dos 3 depoimentos hardcoded |
| Ocultar rating/depoimentos "emagrece" a página de curso | Média × Baixo | Fallbacks neutros de layout; priorizar 17.7 para repor conteúdo real |

---

## QA Results

### Gate — 2026-07-14 (Quinn / @qa)

**Decisão:** ⚠️ CONCERNS → ressalvas incorporadas nesta revisão do documento.

| Item | Ressalva | Tratamento |
|---|---|---|
| C1 | Faltava remediação de dados já persistidos em produção | Nova Story 17.12 (Fase 1) |
| C2 | LGPD ausente na publicação de depoimentos | Consentimento obrigatório no schema + filtro público + auditoria dos hardcoded (17.7) |
| C3 | Fase 2 sem ACs de segurança (jsonb público, hrefs, audit log, route-auth) | ACs de segurança adicionados à 17.6 |
| C4 | 17.4 permitia fix client-side | Derivação de `trilha_nome` no edge function tornada obrigatória |
| R1–R5 | Riscos subestimados (janela visual, preço 0×0, RLS, baselines em lote, 3 MiB) | Tabela de riscos ampliada; regras nos gates de qualidade |
| ACs vagos | 17.8 e 17.10 não falsificáveis | Reescritos como tabelas enumeradas com fonte de verdade e teste por linha |
| Decisões embutidas | D1–D4 misturadas às stories | Seção de elicitação prévia criada; stories marcam bloqueio explícito |

**Condição para promover Fase 1 a Ready:** decisões D1–D4 encaminhadas ao @po (não bloqueiam 17.1/17.3/17.4/17.5; 17.2 requer posição sobre R1). Re-gate não necessário para Fase 1; Fase 2 requer novo `*risk-profile` antes do sprint.
