# Origem de inscrições por turma

## Status

Ready for Review

Em 04/12/2026 o usuário autorizou resolver as pendências, integrar à main e publicar, incluindo a migração de banco. Desenvolvimento concluiu as correções da Agenda e do Next; o QA local passou. DevOps acompanha a revisão final, o CI isolado e a publicação autorizada, com migração antes das funções e do frontend.

## Executor Assignment

- executor: `@dev`
- quality_gate: `@qa`
- quality_gate_tools: `[vitest, eslint, typescript, next-build, sql-review]`
- Apoio: `@data-engineer` para migração, atomicidade e permissões. O veredito de qualidade pertence ao @qa conforme Artigo II da Constitution.

## Story

Como vendas da RH Cursos, quero que a pré-inscrição guarde turma, campanha, canal e peça informados no link, sem novos campos para a pessoa preencher, para exportar os registros e conciliá-los no painel de Resultados sem contar novamente a mesma inscrição quando seu status mudar.

Fontes: pedido do usuário de 04/12/2026 e patch `/Users/pedroaugusto/Documents/Agencia Marketing/acompanhamento/canais/atribuicao-formulario.patch`. A story integra o patch ao site existente, sem nova épica.

## Acceptance Criteria

1. Dado um link válido com `classId`, `utm_campaign`, `utm_source`, `utm_medium` e `utm_content`, ao ir da página do curso ao checkout da mesma turma, os quatro parâmetros e horário de captura acompanham a navegação, sem novos campos no formulário. Fonte: `course-detail-client.tsx`, `CourseDetail.tsx` e `CourseCheckout.tsx` do patch.
2. Dada uma troca de turma ou uma origem incompleta, duplicada na query, inválida ou incompatível com a turma efetiva, a origem não é atribuída à inscrição; a pré-inscrição normal continua disponível. Fonte: helpers compartilhados e uso no checkout/API do patch.
3. Dada origem válida, tanto a API Next quanto a Edge Function validam a origem e usam a nova RPC para gravar inscrição e origem na mesma transação. Sem origem válida, preservam a RPC existente. Fonte: rotas, schemas e migração do patch.
4. Dado acesso administrativo autorizado, vendas vê código de confirmação e origem na inscrição/turma e pode baixar os lotes de origem. Registros sem rastreamento apresentam origem desconhecida. Fonte: read model, configuração e página administrativa do patch.
5. Dada uma exportação de campanha, cada lote contém até 75 inscrições e somente referência de confirmação, status normalizado, datas e origem; exclui lista de espera e dados pessoais. A referência usa o mesmo `codigo_confirmacao` quando o status muda. Fonte: `exportCampaignEnrollments`, rota e testes do patch.
6. Os testes locais cobrem helpers/navegação, validação, escolha da RPC, consulta/exportação e formulário. Lint, typecheck, testes e build têm resultados e limites registrados antes do veredito de QA. Fonte: testes fornecidos, AGENTS.md e Constitution Artigo V.

7. As duas falhas de Agenda são corrigidas tornando o relógio dos testes determinístico em relação às fixtures, preservando o comportamento runtime. Fonte: autorização adicional de 04/12/2026.
8. O Next.js é atualizado para a menor versão corrigida compatível, a partir de fontes oficiais; os pacotes first-party relacionados e lock permanecem coerentes, e os gates são reexecutados antes da integração/publicação. Fonte: autorização adicional de 04/12/2026.

## Escopo

Inclui captura curso → checkout, envio/validação nas duas entradas públicas, coluna JSONB/RPC, leitura administrativa e exportação JSON. O código de confirmação existente é a referência estável.

Não inclui alterar o importador de Resultados, inventar origem retroativa ou acrescentar perguntas. Autorização adicional explícita em 04/12/2026 inclui resolver todas as pendências do gate (fixture Agenda e atualização de segurança Next), integrar à main e publicar, incluindo a migração de banco. Execução externa e confirmação pertencem a @devops após validações; autorização não equivale a publicação já realizada.

## Tasks / Subtasks

- [x] Aplicar e integrar patch ao baseline isolado, preservando a story validada (AC 1–6).
- [x] Integrar helpers de UTM/timestamp/troca de turma, navegação e payload sem novos campos (AC 1–2).
- [x] Integrar schemas, tipos, API Next e Edge Function usando a turma resolvida (AC 2–3).
- [x] Revisar migração com @data-engineer: atomicidade, vínculo e acesso restrito à `service_role` (AC 3).
- [x] Integrar exibição e exportação por turma/lote; validar autenticação, referência estável e ausência de dados pessoais (AC 4–5).
- [x] Executar testes e gates; registrar resultados, atualizar File List e encaminhar ao @qa (AC 6).

- [x] Fixar referência de relógio da fixture Agenda e revalidar os três testes (AC 7).
- [x] Verificar aviso de segurança Next em fontes oficiais e aplicar atualização mínima coerente com lock (AC 8).
- [ ] Reexecutar gates após remediações e obter novo veredito de @qa (AC 6–8).
- [ ] Integrar à main e publicar banco/código via @devops; registrar confirmação externa autorizada.

## Dev Notes

- Base isolada: `origin/main` (`08e7089`), worktree `atribuicao-pre-inscricao-20261204`. Preservar alterações do checkout principal.
- O helper do patch valida tokens de até 80 caracteres, restringe canais, rejeita chaves repetidas na query e aceita timestamp canônico de até 90 dias, sem futuro.
- A origem deve corresponder à turma efetivamente resolvida; troca de turma remove UTM/timestamp.
- A migração adiciona `origem_campanha` anulável e envolve a RPC existente. Deve preceder código que consulta a coluna ou chama a nova RPC quando houver publicação.
- Exportação usa ordem de criação/ID, lotes de 75, status `pre_inscricao`/`confirmada`/`cancelada` e datas de Brasília. Confirmação sem data histórica usa a data de observação conforme o patch; não tratá-la como horário comprovado da confirmação.
- A deduplicação final depende de o importador manter a referência opaca `codigo_confirmacao`; esta story não altera esse importador.

### Dependências e riscos

- Conferir compatibilidade da RPC/enums/grants/esquema atuais. Executar banco local ou de teste se disponível, sem migração remota automática.
- Links precisam trazer todos os parâmetros exigidos e turma correta. Origem é informada pelo link; validação não comprova que o canal declarou a visita.
- Verificar que o transporte preserva `attribution` e mudanças de status preservam `codigo_confirmacao`.
- Build/E2E podem depender de variáveis/serviços. Registrar dependências ausentes; revisão SQL não equivale a execução no banco.

### Testing

- Vitest: `src/__tests__/lib/enrollment-attribution.test.ts`, `src/__tests__/views/public/pre-enrollment.test.tsx`, `src/__tests__/app/api/enrollments-route.test.ts`, `src/__tests__/app/api/admin-read-models-route.test.ts`, `src/__tests__/lib/admin-read-models.test.ts` e `src/__tests__/lib/admin-resource-configs.test.ts`.
- Casos: turma divergente, query repetida/incompleta, origem inválida/ausente, RPC nova/legada, exportação protegida, lote válido/inválido e ausência de dados pessoais.
- Gates: `npm run lint`, `npm run typecheck`, `npm run test:unit`, `npm run build` e `npm test`, com resultado real e limites de ambiente registrados.

## CodeRabbit Integration

`coderabbit_integration.enabled` não está definido no `core-config.yaml` atual. Não presumir CodeRabbit executado; revisão independente de @qa e eventual execução disponível devem ser registradas.

## Change Log

| Data | Versão | Descrição | Autor |
|---|---|---|---|
| 03/12/2026 | 0.1 | Story incluída no patch | Artefato do usuário |
| 04/12/2026 | 0.2 | Critérios e escopo refinados; progresso reaberto para prova local | @po Pax |
| 04/12/2026 | 0.3 | Patch integrado, contagem de lotes corrigida e 74 testes focados aprovados | @dev Dex |
| 04/12/2026 | 0.4 | Corrigida sincronização inicial da query e captura no clique rápido após achado QA em browser; 28 testes focados aprovados | @dev Dex |
| 04/12/2026 | 0.5 | Triagem de atribuição malformada comprovada na rota; evidências finais consolidadas e Ready for Review com ressalvas baseline | @dev Dex |
| 04/12/2026 | 0.6 | Autorização de remediação e publicação; Agenda determinística e Next atualizado para 16.4.5 com evidências oficiais | @dev Dex |

## Dev Agent Record

### Agent Model Used

Codex / Dex (@dev); implementação em worktree isolado.

### Debug Log References

- 04/12/2026 — `npm run test:unit -- src/__tests__/lib/enrollment-attribution.test.ts src/__tests__/views/public/pre-enrollment.test.tsx src/__tests__/app/api/enrollments-route.test.ts src/__tests__/app/api/admin-read-models-route.test.ts src/__tests__/lib/admin-read-models.test.ts src/__tests__/lib/admin-resource-configs.test.ts src/__tests__/views/admin-class-enrollments.test.tsx`: 7 arquivos / 74 testes aprovados.
- 04/12/2026 — após achado QA em browser: `npm run test:unit -- src/__tests__/views/public/pre-enrollment-query-sync.test.tsx src/__tests__/views/public/pre-enrollment.test.tsx src/__tests__/views/public/course-detail.test.tsx`: 3 arquivos / 28 testes aprovados.
- `git diff --check`: aprovado.
- 04/12/2026 — complemento da rota para triagem CodeRabbit: `npm run test:unit -- src/__tests__/app/api/enrollments-route.test.ts`: 13/13 aprovados, incluindo `utm_campaign` numérico, atribuição `null` e array; a inscrição continua com HTTP 201/RPC legada e sem atribuição.
- Validações finais coordenadas por Orion: lint, typecheck e build aprovados. Suíte unitária ampla: 1.399 aprovados e 2 falhas de Agenda reproduzidas também no baseline limpo; não atribuídas a este patch. Os três casos novos da rota foram executados separadamente após essa suíte, sem nova mudança de runtime.
- QA em browser local: `tests/enrollment-attribution.spec.ts`, 3/3 aprovados em 26,2s (CTA, legado `checkout=1`, query ambígua), log `/tmp/rh-cursos-atribuicao-playwright.log`. POST interceptado; essa evidência não prova gravação remota.
- Banco isolado, coordenado por @data-engineer: 580 testes aprovados, incluindo 31 casos desta story, e quatro ensaios de concorrência aprovados; sem acesso/escrita em produção.
- Contrato real exportador → importador de Resultados validado em fixtures para pré-inscrição, confirmação e cancelamento com a mesma referência; material exportado em `/tmp/rh-cursos-atribuicao-results-contract.json`. Os seis testes existentes do consumidor também passaram.
- CodeRabbit executado pelo @qa, log `/tmp/rh-cursos-atribuicao-coderabbit.log`; triagem e veredito sob autoridade de @qa. Aviso Next de baseline e falhas Agenda permanecem como ressalvas, sem declarar o gate global inteiramente verde.

### Completion Notes List

- Remediação adicional autorizada em 04/12/2026: relógio fixo na fixture Agenda (3/3 testes aprovados, runtime preservado) e Next/first-party exatos 16.4.5, versão mínima corrigida conforme comunicado oficial e advisories npm. Evidência e triagem do inventário remanescente em [remediação Next](../qa/origem-inscricoes-next-security-20261204.md); `npm run test:dependencies` 47/47 aprovado. Gates posteriores e publicação continuam com @qa/@devops.

- Patch integrado ao baseline `08e7089`; nenhuma alteração no checkout principal e nenhuma publicação.
- `useAppStore.createEnrollment` já preserva o payload completo tanto na API Next quanto na Edge Function; não foi necessário modificar o transporte. A função legada `createEnrollmentInSupabase` não tem consumidores no formulário.
- Corrigido erro observado pelo @qa em navegador: o `router-compat.useSearchParams` nasce vazio e só lê a URL no efeito; o checkout agora aguarda essa leitura antes de normalizar a turma e reescrever a query. Regressão usa o hook real e verifica URL e payload. O CTA completa o timestamp na ação se o clique preceder o efeito de captura.
- Corrigido limite do patch: o total da lista administrativa inclui lista de espera, enquanto a exportação exclui essa situação. A rota por turma agora retorna `campaignTotal` por uma contagem sem dados pessoais; a interface calcula apenas lotes exportáveis e não oferece download vazio quando esse total é zero.
- Vendas: abrir o detalhe da turma em `/admin/turmas`, localizar “Inscrições desta turma” e baixar “Exportar origem das inscrições” ou todos os lotes numerados. Importar os arquivos no painel de Resultados da mesma turma. Reexportações conservam `codigo_confirmacao` como `reference` para atualizar a inscrição já importada.
- Publicação futura deve aplicar a migração antes do código que lê `origem_campanha`/chama a RPC nova. Confirmação histórica sem data explícita permanece como data de observação, conforme o patch.
- DoD para revisão: implementação, validação/segurança de entrada, casos de erro, testes focados, browser, banco isolado, lint, tipos e build comprovados. A suíte global não está integralmente verde por duas falhas Agenda preexistentes; a aprovação final considera essas ressalvas em QA Results. Sem dependências/variáveis novas, sem commit/push/deploy. As seis referências `devLoadAlwaysFiles`/fallback da configuração não existem nesta cópia; padrões reais e AGENTS foram usados.
- A exportação de uma confirmação sem timestamp histórico fornece data de observação. O consumidor preserva a observação já registrada para a mesma referência/status em reimportações; não interpretar esse campo como a data histórica exata da conversão.

### File List

Arquivos integrados/modificados; incluir evidências de QA ao consolidar o resultado:

- `package.json`
- `package-lock.json`
- `src/__tests__/views/public/agenda.test.tsx`
- `docs/qa/origem-inscricoes-next-security-20261204.md`
- `app/api/admin/enrollments/route.ts`
- `app/api/enrollments/route.ts`
- `docs/stories/2026-12-03-origem-inscricoes.md`
- `src/__tests__/app/api/admin-read-models-route.test.ts`
- `src/__tests__/app/api/enrollments-route.test.ts`
- `src/__tests__/lib/admin-read-models.test.ts`
- `src/__tests__/lib/admin-resource-configs.test.ts`
- `src/__tests__/lib/enrollment-attribution.test.ts`
- `src/__tests__/views/public/pre-enrollment.test.tsx`
- `src/__tests__/views/public/pre-enrollment-query-sync.test.tsx`
- `src/__tests__/views/public/course-detail.test.tsx`
- `src/__tests__/views/admin-class-enrollments.test.tsx`
- `src/components/page-clients/course-detail-client.tsx`
- `src/lib/admin-resource-configs.tsx`
- `src/lib/supabase/admin-read-models.ts`
- `src/lib/supabase/database.types.ts`
- `src/lib/validation.ts`
- `src/types/index.ts`
- `src/views/admin/AdminResourcePage.tsx`
- `src/views/public/CourseCheckout.tsx`
- `src/views/public/CourseDetail.tsx`
- `supabase/functions/_shared/enrollment-attribution.ts`
- `supabase/functions/_shared/validation.ts`
- `supabase/functions/enrollments/index.ts`
- `supabase/migrations/20261203180000_inscricao_origem_campanha.sql`
- `supabase/tests/database/enrollment-attribution.test.sql`
- `tests/enrollment-attribution.spec.ts`

## QA Results

### Revalidação final para integração — 04/12/2026

**@qa Quinn: PASS nos gates locais.** Após a remediação autorizada de Agenda/Next, lint e typecheck passaram; suíte completa com cobertura **1.404/1.404** em 153 arquivos; build **Next 16.4.5** aprovado sem o alerta anterior; browser dedicado **3/3**; contratos de dependências **47/47** e runtime Workers **6/6**. Os testes de integração foram ampliados para gravar origem pela API Next e pela Edge Function em Supabase isolado, preservando guardas e cleanup. O subset compatível passou **14/14** e o CodeRabbit final concluiu cinco verificações sem `critical`; a fixture Edge identificada foi corrigida para obedecer ao contrato de máscara, sem alteração de runtime. O functional amplo com placeholder foi interrompido por ambiente incompatível e não é declarado aprovado. O CI com Supabase isolado é obrigatório antes do merge/publicação e está em acompanhamento pelo @devops.

O [gate atualizado](../qa/gates/origem-inscricoes-20261204.md) e a [triagem de dependências](../qa/origem-inscricoes-next-security-20261204.md) registram o alcance. O audit mantém 32 entradas anteriores, sem condição aplicável confirmada dos avisos altos/crítico no caminho avaliado; não é declarado audit global zerado. Recomenda-se `Ready for Review`. Autorização de publicação recebida; publicação ainda não é comprovada por este parecer local.

### Primeira verificação — histórico anterior à remediação

**04/12/2026 — @qa Quinn: CONCERNS, implementação funcional validada localmente.**

Parecer completo: [gate de origem das inscrições](../qa/gates/origem-inscricoes-20261204.md). Lint e typecheck aprovados; build dedicado aprovado; Playwright 3/3; banco descartável com 580 asserções pgTAP (31 novas) e quatro verificações de concorrência aprovadas. Exportação real reconciliada com consumidor Resultados em fixture, sem duplicar referência entre estados.

A suíte unitária geral teve 1.399 aprovações e duas falhas de Agenda reproduzidas também na base pristine `08e7089`, sem alteração nesses arquivos. O CLI do Next emitiu alerta sobre a dependência instalada; a repetição do build concluiu com exit 0. As duas ressalvas estão no gate e não representam testes integralmente verdes nem aprovação de publicação.

Foram corrigidas e revalidadas a perda da query na hidratação, a captura em clique rápido e a contagem dos lotes exportáveis. CodeRabbit concluiu sete verificações condicionais, triadas com código/testes; nenhuma `critical` e nenhum defeito funcional confirmado remanescente. Correções finais receberam revisão manual e testes após o início dessa análise automatizada.

Recomendação ao executor: `Ready for Review`, com ressalvas explícitas. Persistência do navegador foi interceptada; persistência real foi validada separadamente em banco local. Não houve execução em produção.

## Validação PO

**GO — Ready.** Critérios rastreados ao pedido e patch; escopo, sequência, executores distintos, dependências, riscos, testes e arquivos registrados. Checkboxes originais reabertos por falta de evidência nesta cópia. Nenhum bloqueio de requisitos identificado. Complexidade média: frontend, duas APIs, banco e exportação. Handoff: `@dev` implementar e submeter a `@qa`.
