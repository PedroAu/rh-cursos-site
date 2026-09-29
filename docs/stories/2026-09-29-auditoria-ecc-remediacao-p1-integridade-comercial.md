# Story: Remediar P1 e integridade comercial da auditoria ECC com release segura

## Status

Approved

## Executor Assignment

```yaml
executor: "@dev"
quality_gate: "@qa"
quality_gate_tools:
  - diff-review
  - security-review
  - migration-review
  - rls-role-emulation
  - unit-and-integration-tests
  - authenticated-e2e-isolated
  - accessibility-gate
  - cloudflare-build
  - production-pipeline
  - read-only-production-smoke
assignment_basis: "Pacote full-stack de segurança, dados e integridade comercial; @data-engineer revisa SQL/RLS e @devops detém push, PR, migrations e deploy."
```

## Tracking

> **Origem verificada:** auditoria ECC de 29/09/2026, arquivo
> `/Users/pedroaugusto/Documents/RH Cursos/site_1.0/audit-ecc-2026-09-29/RELATORIO-RH-CURSOS.md`.
>
> **Escopo desta primeira story:** F01 a F09, mais testes, gates, plano de
> backup/rollback, deploy e validação pós-deploy. Os achados F10 a F15 ficam
> fora desta entrega e devem permanecer rastreados para stories posteriores.
>
> **ClickUp não sincronizado:** a criação solicitada está restrita aos
> artefatos locais em `docs/stories/`; não foi feita escrita externa.

## Story

**As a** responsável pela segurança e pela operação comercial da RH Cursos,
**I want** corrigir as fronteiras de autorização/sessão, recuperar os portais e tornar turma, preço e conteúdo editorial consistentes,
**so that** a release possa ser implantada sem expor dados, personificar operadores, trocar a escolha do cliente, publicar informação comercial incorreta ou remover comportamento, dados e arquivos válidos.

## Contexto e valor

A auditoria ECC confirmou que a superfície pública funciona, que o checkout
remoto está atualizado em relação à cópia originalmente auditada e que a base
possui lint, typecheck, testes, OpenAPI, design system, build e smoke públicos
operacionais. Esses controles devem ser preservados.

O risco prioritário está nas fronteiras de confiança: RPCs editoriais
`SECURITY DEFINER` podem confiar em um `p_actor_id` fornecido pelo chamador
(F01); o refresh SSR pode regravar cookies sem `HttpOnly`/`Secure` (F02); e o
guard administrativo aceita papel válido sem comprovar AAL2 para uma conta com
MFA (F03). Além disso, aluno e instrutor entram por cookie SSR, mas seus portais
tentam recuperar a identidade no cliente browser (F04).

Na jornada comercial, usuários comuns autenticados podem conservar acesso a
campos privados das tabelas de catálogo (F05); a pré-inscrição pode substituir
silenciosamente uma turma que ficou indisponível (F06); turmas já encerradas
podem aparecer como próximas e ser aceitas (F07); preço de turma igual a zero
pode ser apresentado como gratuidade embora o domínio o trate como não
preenchido (F08); e páginas de artigo geradas estaticamente não têm revalidação
confirmada (F09).

Esta story é uma remediação brownfield. Ela não autoriza redesign, refatoração
ampla, limpeza de arquivos, mudança de provedor, alteração destrutiva de schema
ou edição de dados produtivos. Cada correção deve ser pequena, revisável e
protegida por teste de regressão antes da próxima etapa.

## Dependências e sequência obrigatória

- A branch de correção deve partir do `origin/main` reconciliado e preservar
  todo trabalho local existente. O checkout dedicado
  `codex/audit-fixes-deploy` foi criado limpo a partir de `origin/main`, mas o
  executor deve reconfirmar o estado imediatamente antes de editar.
- REC-202, REC-203, REC-204 e REC-410 permanecem a base da sessão SSR,
  autorização server-side e remoção do legado; esta story corrige regressões e
  lacunas sem restaurar HMAC, `localStorage` ou `x-rh-session` como autoridade.
- As projeções públicas de REC-103 e o cliente público de REC-104 devem
  continuar sendo o contrato de leitura anônima do catálogo.
- O pipeline de produção existente mantém a ordem CI → migrations → functions
  → frontend; operações remotas, PR, migration hospedada, deploy e rollback são
  autoridade exclusiva de `@devops`.
- A promoção é dividida em pelo menos duas ondas. A primeira entrega e valida
  em produção o portal SSR/BFF de F04. Somente depois do smoke autenticado dos
  dois portais, uma segunda PR/release pode aplicar a redução de ACLs/RLS de
  F05. Como o pipeline aplica migrations antes de functions/frontend, a
  migration de F05 não pode compartilhar o primeiro dispatch com o consumidor
  server-side que a torna segura.
- O banco de produção só pode ser consultado de modo read-only durante o
  diagnóstico. Testes com escrita devem usar o projeto Supabase E2E isolado.

## Acceptance Criteria

1. **Preservação e baseline antes de editar**
   - O executor registra branch, SHA base, `git status`, divergência com
     `origin/main` e inventário dos arquivos já modificados/não rastreados.
   - Nenhum `reset --hard`, checkout destrutivo, remoção recursiva, descarte de
     stash, exclusão de arquivo relevante ou sobrescrita de configuração é
     usado para reconciliar o checkout.
   - O baseline funcional é executado antes das correções, ou a impossibilidade
     concreta é documentada. Falha preexistente não é ocultada nem corrigida por
     exclusão de teste/funcionalidade.

2. **F01 — RPCs editoriais não aceitam personificação pelo chamador**
   - Uma migration nova, forward-only e sem perda de dados revoga `EXECUTE` de
     `PUBLIC`, `anon` e `authenticated` nas assinaturas de
     `admin_save_blog_post_content`, `admin_transition_blog_post` e
     `can_blog_capability`, mantendo somente o canal server-side já autorizado.
   - A migration também neutraliza privilégios padrão que possam reabrir a
     execução pública em funções editoriais futuras do mesmo contrato, sem
     alterar linhas de posts, revisões, permissões ou auditoria.
   - O fluxo válido do admin via BFF/`admin-resources` continua salvando e
     transicionando conteúdo com o ator derivado da sessão server-side validada.
   - Testes SQL negativos provam que `anon`, aluno autenticado e UUID de outro
     operador não executam as RPCs; teste positivo prova o caminho server-side
     autorizado. Antes e depois da migration, um snapshot read-only de ACLs
     (`proacl`/`has_function_privilege`) é anexado à evidência sem PII.

3. **F02 — refresh preserva a política canônica de cookies SSR**
   - `src/lib/supabase/middleware.ts` reutiliza a política canônica de
     `buildSsrCookieOptions()` ao criar o cliente SSR e ao propagar cookies,
     preservando opções específicas de expiração/remoção geradas pelo SDK.
   - Login, refresh normal, refresh com cookies fragmentados e logout mantêm
     `HttpOnly`, `SameSite=Lax`, `Path=/` e `Secure` em produção; tokens de
     acesso/refresh não aparecem no corpo, `localStorage`, logs ou JavaScript.
   - Teste de regressão reproduz o caso auditado do cookie expirado e falha se
     qualquer fragmento renovado perder `HttpOnly` ou `Secure` em produção.

4. **F03 — autorização administrativa exige AAL2 quando aplicável**
   - O guard server-side consulta o nível atual/seguinte de garantia da sessão,
     além do papel fresco, antes de autorizar operações administrativas.
   - Admin com fator verificado (`nextLevel=aal2`) e sessão AAL1 recebe negação
     fail-closed; admin com sessão AAL2 válida é aceito. Uma resposta válida
     `currentLevel=aal1`/`nextLevel=aal1` preserva o acesso da conta que ainda
     não possui fator verificado; ausência, formato inválido ou erro da consulta
     de AAL nega acesso.
   - Aluno e instrutor continuam usando o nível permitido por seu contrato; a
     correção não promove papel, não ignora MFA e não cria bypass por rota.
   - Testes cobrem guards e consumidores administrativos relevantes, incluindo
     AAL1 com `nextLevel=aal2`, AAL2, sessão ausente, papel insuficiente e erro
     do provedor.

5. **F04 — portais usam a sessão SSR canônica em contexto limpo**
   - Dados de aluno e instrutor são obtidos por Server Component ou BFF
     same-origin que lê o cookie SSR e deriva o usuário no servidor; o browser
     não depende de sessão persistida em `localStorage` nem de
     `supabase.auth.getUser()` sem bridge.
   - O isolamento atual é preservado: aluno lê somente o próprio perfil e suas
     inscrições; instrutor lê somente seu perfil, suas turmas e os alunos
     permitidos pelo contrato; admin não é implicitamente tratado como aluno ou
     instrutor.
   - E2E autenticado, no Supabase isolado e em contexto de navegador limpo,
     prova login → `/aluno` e login → `/instrutor`, reload direto do portal,
     sessão expirada e tentativa de acesso cruzado. Nenhum teste autenticado
     escreve ou usa credenciais de produção.

6. **F05 — usuários comuns não leem campos privados do catálogo**
   - A ACL/RLS efetiva de produção é inspecionada read-only antes da mudança; a
     evidência distingue contrato de migration de estado hospedado.
   - `anon` e usuários comuns autenticados consomem somente as projeções/colunas
     públicas do catálogo. Um aluno não consegue selecionar `instrutor.email`,
     `instrutor.telefone`, `turma.observacoes` ou outros campos privados de
     tabela base por participar de uma policy pública permissiva.
   - Os acessos válidos de admin e os dados próprios necessários aos portais
     continuam funcionando pelo canal server-side autorizado.
   - Testes SQL com emulação de `anon`, `authenticated`/student, instructor,
     admin e `service_role` comprovam a matriz; nenhuma policy permissiva é
     tratada como restritiva por engano.

7. **F06 — a pré-inscrição nunca troca a turma silenciosamente**
   - Se a turma escolhida ficou indisponível entre seleção e envio, UI e API
     recusam a submissão com mensagem acionável e exigem nova escolha.
   - A existência de outra turma aberta, da turma preferida do curso ou da
     primeira turma ordenada não autoriza substituição do `classId` enviado.
   - O recibo registra exatamente a turma selecionada e aceita; não há criação
     de inscrição para turma diferente.
   - Testes unitários, de rota e E2E cobrem: A encerra durante o preenchimento,
     B permanece aberta, nenhum fallback para B ocorre e nenhuma escrita é
     feita antes da confirmação explícita da nova escolha.

8. **F07 — turmas encerradas não são próximas nem elegíveis**
   - A regra temporal fica centralizada, documentada e aplicada de forma
     consistente na home, catálogo/checkout, API e validação SQL/RPC envolvida.
   - Datas de `turma` são datas civis. O dia corrente é calculado em
     `America/Sao_Paulo`; para modalidades não gravadas, a turma permanece
     elegível durante todo o dia de `coalesce(data_fim, data_inicio)` e só fica
     encerrada quando essa data é anterior ao dia corrente. `data_inicio`,
     isoladamente, não bloqueia inscrição em turma ainda não encerrada.
   - `Gravado` sem `data_fim` é oferta contínua e não expira pela
     `data_inicio`; quando `data_fim` existe, respeita o mesmo fim inclusivo.
   - Com relógio fixado em 29/09/2026, turmas encerradas em agosto não aparecem
     em “Próximas turmas” e não aceitam pré-inscrição, ainda que o status/vagas
     não tenham sido atualizados operacionalmente.
   - Turma já iniciada e ainda não encerrada não é rotulada como “próxima”, mas
     continua elegível até o fim inclusivo segundo status e vagas. Pagamento
     confirmado após a turma encerrar não reserva vaga nem confirma a inscrição:
     o gateway passa a `MANUAL_REVIEW`, preservando pagamento e inscrição para
     reconciliação operacional.
   - A mudança não altera datas, status ou vagas existentes no banco; corrige a
     interpretação e impede nova solicitação indevida.

9. **F08 — preço exibido segue o contrato do domínio**
   - O checkout reutiliza `resolveDisplayPrice`; turma com preço `0` ou ausente
     e curso com preço positivo mostra o preço do curso.
   - Se turma e curso não têm preço positivo, o checkout mostra “Sob consulta”
     e nunca “R$ 0,00”/“Grátis” por inferência.
   - Resumo, cards e payloads que exibem preço permanecem coerentes, sem mudar
     o valor armazenado ou criar cobrança.

10. **F09 — artigo publicado atualiza HTML, metadata e JSON-LD**
    - A página `app/blog/[slug]/page.tsx` possui política explícita de
      revalidação compatível com o padrão de 300 segundos já usado nas páginas
      públicas, ou invalidação on-demand mais forte, sem depender de novo
      deploy para refletir publicação/edição/arquivamento.
    - Publicar ou editar atualiza HTML inicial, título/descrição/canonical,
      Open Graph e JSON-LD no prazo máximo documentado; arquivar deixa de servir
      o artigo público e seus metadados após o mesmo prazo.
    - Testes verificam cache/revalidação e conteúdo server-rendered, não apenas
      a hidratação do `BlogPostClient`.

11. **Migração, backup e rollback são seguros**
    - Toda mudança de banco é aditiva/compatível e idempotente quando
      reaplicável; não contém `DROP TABLE`, `DROP COLUMN`, truncamento, delete,
      reescrita em massa ou alteração de dados de negócio.
    - Antes do dispatch, `@data-engineer` revisa SQL, matriz de privilégios,
      locks e convergência; `@devops` registra disponibilidade/retention de
      backup ou PITR e o ponto temporal de recuperação aplicável.
    - O rollback de aplicação usa o deployment/version ID Cloudflare anterior.
      A correção de segurança de banco é forward-only: qualquer defeito recebe
      uma migration corretiva; não se reabre execução pública das RPCs como
      rollback automático.
    - O plano separa rollback de frontend, functions e database e define
      critérios objetivos de abortar a promoção sem apagar dados.

12. **Gates locais e de CI não regridem**
    - Passam: `npm run lint`, `npm run typecheck`, `npm run test:unit`,
      `npm run test:coverage`, `npm run test:db`,
      `npm run docs:api:check-drift`, `npm run validate-design-system`,
      `npm run test:a11y:baseline`, `npm run build` com
      `NODE_ENV=production` e `npm run build:workers`.
    - A cobertura não diminui nas linhas alteradas; testes novos cobrem os
      cenários negativos de segurança e as regressões F01–F09.
    - E2E de autenticação/portais/checkout roda somente no ambiente isolado com
      flags de escrita explícitas; o smoke de produção permanece público e
      read-only.
    - Secret scan e revisão de segurança não apresentam achado CRITICAL/HIGH
      não tratado no escopo.

13. **Promoção e deploy seguem o fluxo autorizado**
    - `@dev` encerra implementação apenas com File List e evidências atualizadas;
      `@qa` emite veredito independente; `@devops` executa commit/push/PR e
      observa todos os checks requeridos.
   - Após merge aprovado, `@devops` registra SHA candidato, run automático de
     CI, deployment/version ID Cloudflare anterior e aciona o
     `workflow_dispatch` da Production Pipeline, sem bypass, na ordem
     CI → migrations → functions → frontend.
   - A onda 1 implanta F04 e comprova os portais SSR/BFF. A migration restritiva
     de F05 só entra na onda 2, depois desse smoke; um único dispatch que aplique
     F05 antes do novo consumidor é bloqueado pelo gate de promoção.
    - Falha em CI, migration, function ou frontend impede a etapa dependente e
      aciona o plano específico de rollback/roll-forward.

14. **Smoke pós-deploy e documentação comprovam a release**
    - O smoke público read-only confirma home, cursos, agenda, blog, contato,
      login, robots, sitemap, ausência das turmas encerradas e preço coerente.
    - Contas de teste autorizadas validam, sem PII em logs: refresh seguro,
      bloqueio AAL1 do admin, admin AAL2, portais aluno/instrutor, tentativa de
      acesso cruzado, leitura privada negada e pré-inscrição stale bloqueada.
    - Publicação/edição/arquivamento de um artigo de teste controlado comprova a
      revalidação; qualquer conteúdo de teste é identificado e tratado pelo
      procedimento operacional aprovado, sem apagar conteúdo real.
    - Story, relatório de release, matriz de resultados, URLs de runs e
      evidências sanitizadas ficam atualizados. A release só recebe `Done`
      depois de produção validada ou rollback/roll-forward concluído.

## Escopo

### Incluído

- F01 a F09 do relatório ECC.
- Cookies SSR, guard de papel/AAL, consumidores administrativos e portais.
- ACLs/RLS/RPCs do blog e privacidade das tabelas/projeções de catálogo.
- Seleção/elegibilidade de turma, preço e revalidação de artigo.
- Testes unitários, rota, SQL, integração, E2E isolado, acessibilidade, build
  Next/OpenNext, segurança, pipeline, deploy e smoke pós-deploy.
- Plano de backup, roll-forward de banco e rollback Cloudflare/functions.

### Fora do escopo

- F10 a F15 da auditoria ECC.
- Redesign visual, novas funcionalidades de LMS, refactor amplo do AppStore,
  troca de stack/provedor ou reorganização geral de diretórios.
- Limpeza de arquivos, dados, secrets, migrations antigas ou conteúdo.
- Alteração de coorte comercial, envio de e-mail/Telegram, pagamento real,
  teste de carga ou mudança em dados produtivos.
- Correção de datas/status/vagas diretamente no banco como substituto da regra
  de elegibilidade.

## Tasks / Subtasks

- [ ] **Task 0 — Preservar e provar a base** (AC: 1, 11)
  - [ ] Reconfirmar `git status`, SHA/branch, `origin/main` e ausência de processo interrompido antes de editar.
  - [ ] Inventariar e preservar qualquer mudança local/não rastreada encontrada; interromper se houver sobreposição não conciliável.
  - [ ] Registrar baseline de testes/gates e inventário de migrations, sem editar secrets ou ambientes reais.
  - [ ] Criar matriz F01–F09 → arquivos → testes → evidência → rollback.

- [ ] **Task 1 — Fechar F01 com migration e contrato server-side** (AC: 2, 11)
  - [ ] Capturar ACLs hospedadas atuais read-only e comparar com as migrations versionadas.
  - [ ] Adicionar migration forward-only que revoga execução pública/cliente das três funções editoriais listadas no AC 2 e conserva `service_role`.
  - [ ] Revisar `admin-resources` para garantir ator derivado somente da sessão validada e ausência de header/payload confiado do browser.
  - [ ] Estender `supabase/tests/database/blog-editorial-architecture.test.sql` com cenários de privilégio e personificação.

- [ ] **Task 2 — Fechar F02 e F03 no contrato canônico de sessão** (AC: 3, 4)
  - [ ] Reutilizar `buildSsrCookieOptions()` no middleware sem perder opções de expiração/remoção do SDK.
  - [ ] Adicionar regressões de refresh expirado, cookies fragmentados, produção/local E2E e logout.
  - [ ] Incorporar AAL atual/seguinte ao resultado de autorização server-side e negar admin AAL1 quando há MFA.
  - [ ] Cobrir `requireServerRole` e rotas administrativas com testes negativos/fail-closed e AAL2 positivo.

- [ ] **Task 3 — Migrar leitura dos portais para a fronteira SSR/BFF** (AC: 5, 6)
  - [ ] Remover a dependência dos portais de `auth.getUser()` no cliente browser, preservando os view models existentes.
  - [ ] Resolver identidade e consulta por cookie SSR no servidor/same-origin, mantendo filtro por `user_id`/proprietário.
  - [ ] Cobrir aluno, instrutor, reload, sessão expirada, papel cruzado e ausência de perfil em unit/integration/E2E isolado.
  - [ ] Confirmar que nenhum token, PII ou service role chega ao browser/log.

- [ ] **Task 4 — Fechar F05 com matriz explícita de acesso** (AC: 6, 11)
  - [ ] Modelar a matriz esperada para `anon`, student, instructor, admin e `service_role` nas tabelas e views públicas.
  - [ ] Criar migration mínima de ACL/RLS/projeção que retire campos privados de usuários comuns autenticados sem quebrar portais/admin.
  - [ ] Estender os testes REC-103/portais para negar colunas privadas e permitir projeções públicas/recursos próprios.
  - [ ] Revisar policies permissivas combinadas por OR e documentar o resultado efetivo, não apenas o SQL nominal.

- [ ] **Task 5 — Preservar escolha da turma e impedir datas vencidas** (AC: 7, 8)
  - [ ] Centralizar predicados temporais e de elegibilidade com data civil de `America/Sao_Paulo`, fim inclusivo e relógio testável.
  - [ ] Remover fallback silencioso de turma na UI, rota Next e resolver compartilhado usado no fluxo de inscrição.
  - [ ] Fazer UI/API devolverem erro acionável para seleção stale antes da RPC de escrita.
  - [ ] Alinhar home, catálogo, checkout, API e SQL/RPC para negar turmas encerradas, manter elegibilidade até o fim inclusivo e não rotular turma em andamento como próxima.
  - [ ] Tratar `Gravado` sem `data_fim` como contínuo e respeitar o fim inclusivo quando `data_fim` estiver preenchida.
  - [ ] Enviar pagamento confirmado após encerramento para `MANUAL_REVIEW`, sem reservar vaga, confirmar inscrição, apagar ou sobrescrever o pagamento recebido.
  - [ ] Adicionar testes com A encerrada/B aberta, fim hoje/fim ontem, início passado com fim futuro, `Gravado` com/sem fim, pagamento tardio e relógio fixo em 29/09/2026.

- [ ] **Task 6 — Corrigir preço de exibição** (AC: 9)
  - [ ] Reutilizar `resolveDisplayPrice` no resumo do checkout e consumidores equivalentes.
  - [ ] Exibir “Sob consulta” quando não houver preço positivo, sem mudar persistência ou cobrança.
  - [ ] Cobrir preço da turma, fallback para curso, ambos zero/ausentes e consistência entre telas.

- [ ] **Task 7 — Implementar revalidação editorial verificável** (AC: 10)
  - [ ] Definir ISR de 300 segundos no detalhe do blog e/ou invalidação on-demand no caminho server-side de edição/transição.
  - [ ] Garantir que HTML, metadata, Open Graph e JSON-LD usam a mesma versão do post.
  - [ ] Cobrir publicação, edição e arquivamento com teste server-rendered/cache e cenário de produção controlado.

- [ ] **Task 8 — Executar gates e revisão independente** (AC: 11, 12)
  - [ ] Executar unitários focalizados após cada pacote e a suíte completa ao final.
  - [ ] Executar lint, typecheck, coverage, DB tests, OpenAPI, design system, Axe, build Next e build OpenNext/Cloudflare.
  - [ ] Executar E2E autenticado/escrita apenas no Supabase isolado; preservar produção read-only.
  - [ ] Submeter SQL a `@data-engineer`, segurança a `@architect` quando houver decisão nova e veredito final a `@qa`.

- [ ] **Task 9 — Preparar release, backup e rollback** (AC: 11, 13)
  - [ ] Documentar ordem da migration, efeito de locks, convergência e migration corretiva de emergência.
  - [ ] Registrar backup/PITR/retention e deployment/version IDs anteriores sem expor segredos.
  - [ ] Atualizar File List e evidências; entregar a `@devops` para commit/push/PR.
  - [ ] Exigir CI e revisão verdes antes do merge e do dispatch completo.
  - [ ] Planejar PRs/releases separadas: F04 e smoke dos portais na onda 1; F05 somente na onda 2 após a evidência da primeira onda.

- [ ] **Task 10 — Implantar e validar produção** (AC: 13, 14)
  - [ ] `@devops` registra SHA e runs, executa o Production Pipeline sem bypass e observa cada estágio.
  - [ ] Executar smoke público read-only e verificações autenticadas controladas com contas de teste autorizadas.
  - [ ] Comprovar revalidação de artigo, bloqueios de segurança, portais e integridade de turma/preço.
  - [ ] Em falha, executar rollback Cloudflare/functions ou migration corretiva forward-only, repetir smoke e registrar resultado.

## Dev Notes

### Fonte de requisitos e limites de evidência

- F01–F09, impacto, reproduções e aceites originais vêm do relatório ECC de
  29/09/2026. A auditoria demonstrou contratos no código/SQL e reproduções
  offline, mas não validou ACLs atuais, MFA hospedado, contas reais dos portais,
  pagamento, restore ou cache efetivo do Worker. A implementação deve fechar
  essas lacunas com evidência atual, sem transformar hipótese em incidente
  confirmado. [Source: `audit-ecc-2026-09-29/RELATORIO-RH-CURSOS.md#4-achados-e-correções`]
- O mesmo relatório exige reconciliar o checkout sem reset destrutivo e
  preservar controles válidos do Supabase, Asaas, AWS e pipeline. [Source:
  `audit-ecc-2026-09-29/RELATORIO-RH-CURSOS.md#6-controles-que-devem-ser-preservados`]

### Arquitetura de identidade e autorização

- Supabase Auth é a autoridade de identidade; cookies SSR devem ser
  `HttpOnly`, `Secure` em produção e `SameSite=Lax`; tokens não pertencem a
  `localStorage`. [Source: `docs/architecture/adr-016-identidade-bff-rec201.md#d1--supabase-auth-é-a-única-autoridade-de-identidade-browser-e-servidor-ratificada`]
- Contas com MFA ativo exigem AAL2 e falham fechado; a verificação ocorre nas
  operações administrativas sensíveis, além do login. [Source:
  `docs/architecture/adr-016-identidade-bff-rec201.md#d3--login-exige-aal2-quando-a-conta-tem-mfa-ativo-ratificada`]
- Identidade/papel são resolvidos no BFF same-origin; browser acessa diretamente
  somente leituras públicas sob anon/RLS. Headers internos enviados pelo
  cliente devem ser descartados e reconstruídos no servidor. [Source:
  `docs/architecture/adr-016-identidade-bff-rec201.md#d4--limites-do-bff-operações-privilegiadas-resolvem-no-servidor-browser-chama-same-origin-ratificada-princípio`]
- A migração é incremental e forward-only; HMAC não pode voltar a ser
  autoridade como rollback. [Source:
  `docs/architecture/adr-016-identidade-bff-rec201.md#d5--migração-incremental-strangler-forward-only-ratificada-sequência`]

### Estrutura e arquivos candidatos

- Route files em `app/` devem compor páginas e não carregar regra de negócio;
  infraestrutura transversal de auth/Supabase fica em `src/lib/`. Código novo
  de feature deve preferir `src/features/`, mantendo `src/views/` como shim
  incremental quando necessário. [Source:
  `docs/architecture/frontend-feature-first-architecture.md#decisions`]
- Candidatos principais, confirmados no estado atual:
  - F01: `supabase/migrations/20260914120000_blog_editorial_architecture.sql`,
    `supabase/migrations/20260914123000_blog_content_atomic_save.sql`, nova
    migration, `supabase/functions/admin-resources/index.ts` e
    `supabase/tests/database/blog-editorial-architecture.test.sql`.
  - F02/F03: `src/lib/supabase/middleware.ts`,
    `src/lib/supabase/session.ts`, `src/lib/supabase/authorize.ts`,
    `src/__tests__/lib/supabase-ssr-session.test.ts` e
    `src/__tests__/lib/supabase-authorize.test.ts`.
  - F04/F05: `app/aluno/`, `app/instrutor/`,
    `src/views/portal/StudentPortal.tsx`,
    `src/views/portal/InstructorPortal.tsx`,
    `src/lib/supabase/portal-data.ts`, migrations de ACL/RLS e testes de portal.
  - F06–F08: `src/views/public/CourseCheckout.tsx`,
    `src/lib/enrollment-class-resolution.ts`,
    `supabase/functions/_shared/enrollment-class-resolution.ts`,
    `app/api/enrollments/route.ts`, `src/views/public/Home.tsx` e testes de
    checkout/enrollment.
  - F09: `app/blog/[slug]/page.tsx`, caminho editorial de
    `admin-resources`, testes de blog e cache/renderização.
- Não criar diretórios vazios nem mover features em massa nesta correção.
  [Source: `docs/architecture/frontend-feature-first-architecture.md#lightweight-clean-architecture`]

### Dados, migrations e privacidade

- O sistema usa PostgreSQL/Supabase com RLS e papéis user/instructor/admin; a
  arquitetura marca validação de RLS, teste de migrations e drift como caminho
  crítico. [Source: `docs/architecture/system-architecture.md#3-database-architecture-supabase`]
- O repositório documenta backups diários, retenção automatizada de sete dias e
  PITR disponível, além de recomendar procedimento de restore. Isso deve ser
  verificado no ambiente atual antes da promoção, não apenas assumido. [Source:
  `docs/database/DB-AUDIT.md#42-backup--recovery`]
- O padrão seguro documentado usa mudanças compatíveis/idempotentes e evita
  `DROP TABLE`/`DROP COLUMN`. [Source:
  `docs/database/DB-AUDIT.md#43-migration-safety`]

### Regra temporal aprovada para F07

- `turma.data_inicio` e `turma.data_fim` são datas civis; comparações usam o dia
  corrente em `America/Sao_Paulo`, sem converter a coluna `date` para instante.
- O fim é inclusivo: modalidades não gravadas expiram somente quando
  `coalesce(data_fim, data_inicio) < hoje`. Não se bloqueia uma turma apenas
  porque `data_inicio <= hoje` enquanto seu fim ainda não passou.
- `Gravado` sem `data_fim` é contínuo; `Gravado` com `data_fim` expira depois do
  fim inclusivo.
- Um evento de pagamento recebido depois do encerramento preserva o registro
  financeiro e encaminha o gateway para `MANUAL_REVIEW`; não reserva vaga nem
  confirma a inscrição automaticamente.

### Deploy e rollback

- A arquitetura usa Cloudflare Workers/OpenNext; o build do alvo é
  `npm run build:workers`. [Source:
  `docs/architecture/system-architecture.md#6-deployment-strategy`]
- A Production Pipeline executa CI e, em `workflow_dispatch`, ordena migration,
  functions e frontend por dependências. A story não autoriza alterar essa
  ordem nem contornar gates. [Source:
  `.github/workflows/production-pipeline.yml#jobs`]
- Rollback de frontend usa `wrangler deployments list` e
  `wrangler rollback`; rollback de código Git isolado não substitui o rollback
  do deployment ativo. [Source: `docs/DEPLOYMENT.md#rollback`]

### Project Structure Notes

- `docs/framework/tech-stack.md`, `docs/framework/coding-standards.md` e
  `docs/framework/source-tree.md` configurados em `core-config.yaml` não existem
  neste checkout. Foram usados os fallbacks reais
  `docs/architecture/system-architecture.md`,
  `docs/architecture/frontend-feature-first-architecture.md` e ADR-016.
- Não há documento separado `testing-strategy.md`, `database-schema.md`,
  `backend-architecture.md`, `rest-api-spec.md` ou `external-apis.md`; os
  comandos e lanes efetivos foram confirmados em `package.json`,
  `.github/workflows/ci.yml` e `.github/workflows/production-pipeline.yml`.
- O relatório ECC referencia a cópia auditada em `rh-cursos-site`; os caminhos
  candidatos acima foram reconfirmados nesta worktree atualizada e não devem
  ser copiados cegamente de outra cópia.

## Testing

### Estratégia

- **Unitários/Vitest:** predicados de data, resolução de turma/preço, cookies,
  autorização AAL e view models de portal. Testes devem congelar relógio/fuso e
  usar clientes Supabase mockados quando não precisam de banco.
- **Integração de rota:** sessão, guards, endpoints de portal, inscrição stale e
  comportamento editorial server-side.
- **Banco/pgTAP:** ACLs das RPCs, matriz de papéis, projeções públicas, campos
  privados, RLS permissiva e invariantes da inscrição. Rodar por
  `npm run test:db` no ambiente criado pelo harness.
- **E2E/Playwright:** login/refresh/MFA, portais em contexto limpo, escolha de
  turma, ausência de troca silenciosa e revalidação do blog. Escrita somente no
  Supabase isolado; produção usa smoke read-only.
- **Acessibilidade:** manter o gate Axe e incluir estados de erro/seleção do
  checkout e superfícies autenticadas exercitadas, sem aceitar relatório vazio.
- **Build/deploy:** Next em `NODE_ENV=production`, OpenNext/Cloudflare, CI e
  pipeline produtivo. [Source: `docs/architecture/system-architecture.md#7-testing-strategy`]

### Cenários mínimos de regressão

1. `anon` e `authenticated` não executam RPC editorial; `service_role` via BFF funciona.
2. Refresh expirado e cookies fragmentados preservam flags seguras.
3. Admin MFA+AAL1 é negado; AAL2 é aceito; falha da consulta de AAL nega.
4. Aluno e instrutor entram/recarregam portal sem `localStorage`; acesso cruzado falha.
5. Student não seleciona campos privados; projeções públicas e dados próprios funcionam.
6. Turma A fecha durante formulário, B aberta não é enviada automaticamente.
7. Em 29/09/2026, turmas encerradas em agosto não aparecem nem aceitam inscrição; fim em 29/09 ainda é elegível, início passado com fim futuro segue elegível, `Gravado` sem fim continua e pagamento pós-encerramento vai para `MANUAL_REVIEW`.
8. Turma preço zero usa preço do curso; ambos sem preço exibem “Sob consulta”.
9. Publicar/editar/arquivar atualiza HTML/metadata/JSON-LD no prazo documentado.
10. Migration reaplicável converge; pipeline e smoke pós-deploy preservam dados e comportamento válido.

## 🤖 CodeRabbit Integration

> **CodeRabbit Integration**: Disabled
>
> `coderabbit_integration.enabled` não está configurado no
> `.aiox-core/core-config.yaml`. A validação usa revisão independente de
> `@qa`, revisão SQL por `@data-engineer`, revisão de segurança quando aplicável
> e os gates técnicos desta story.

## Story Draft Checklist Result

**Readiness:** APPROVED — GO
**Clarity score:** 10/10
**Major gaps:** nenhum bloqueador de preparação. A regra temporal de F07 foi
fechada com data civil de São Paulo, fim inclusivo, `Gravado` contínuo sem
`data_fim` e pagamento tardio em `MANUAL_REVIEW`. ACLs atuais, backup/PITR e
configuração MFA hospedada exigem conferência operacional read-only durante a
execução, conforme critérios já definidos. A redução de grants de F05 exige uma
segunda onda, posterior ao deploy e smoke dos portais SSR/BFF de F04.

| Category | Status | Issues |
|---|---|---|
| 1. Goal & Context Clarity | PASS | Objetivo, valor, escopo F01–F09, preservação e sequência em duas ondas estão explícitos. |
| 2. Technical Implementation Guidance | PASS | Arquivos candidatos, fronteiras SSR/BFF, migrations, papel dos agentes e gates foram delimitados. |
| 3. Reference Effectiveness | PASS | Requisitos do relatório foram resumidos; ADR-016, arquitetura, DB audit, workflows e rollback apontam para seções específicas. |
| 4. Self-Containment Assessment | PASS | Cada finding possui resultado observável, limites e cenários negativos; não depende de reler toda a auditoria. |
| 5. Testing Guidance | PASS | Unit, rota, pgTAP, E2E isolado, Axe, builds, CI, smoke e pós-deploy são mensuráveis. |
| 6. CodeRabbit Integration (conditional) | N/A | Integração não configurada; gates independentes definidos. |

### Developer Perspective

- A implementação pode começar por F01–F03 sem decisão adicional, depois
  avançar incrementalmente para portais e integridade comercial.
- F07 não depende de nova decisão: usa fim inclusivo em data civil de São Paulo,
  mantém `Gravado` sem fim como contínuo e encaminha pagamento pós-encerramento
  para `MANUAL_REVIEW`.
- F04 deve estar implantado e validado antes de F05; a ordem interna do pipeline
  impede agrupar o novo consumidor e a redução de grants em um único dispatch.
- Pontos que podem interromper a promoção, mas não a implementação local: ACL
  hospedada divergente das migrations, ausência de projeto E2E isolado, backup
  ou PITR não comprovado, conta de teste sem MFA/AAL2 e falta de credenciais de
  deploy. Esses itens devem ser evidenciados e encaminhados ao agente responsável.

## Change Log

| Date | Version | Description | Author |
|---|---:|---|---|
| 2026-09-29 | 0.1 | Draft da primeira remediação ECC: F01–F09, preservação, gates, backup/rollback, deploy e validação pós-deploy. | River (@sm) |
| 2026-09-29 | 0.2 | Validação PO: regra F07 fechada, F01 cobre as três funções e promoção F04→F05 separada em duas ondas. Status aprovado. | Pax (@po) |

## Dev Agent Record

### Agent Model Used

_A preencher pelo executor._

### Debug Log References

_A preencher pelo executor._

### Completion Notes List

_A preencher pelo executor._

### File List

- `docs/stories/2026-09-29-auditoria-ecc-remediacao-p1-integridade-comercial.md`
- `docs/stories/index.md` (índice gerado)

### Release Evidence

_A preencher por `@devops` com SHA, PR, runs, migration, deployment/version IDs,
smoke, rollback/roll-forward e evidências sanitizadas._

## QA Results

_A preencher por `@qa` após implementação e antes da promoção produtiva._
