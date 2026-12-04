# Origem de inscrições — parecer de QA local

Data: 04/12/2026. Revisor: @qa Quinn. Story: [Origem de inscrições por turma](../../stories/2026-12-03-origem-inscricoes.md).

**Gate local: PASS.** A implementação e as pendências locais foram revalidadas após a correção das fixtures de Agenda e a atualização mínima de Next para `16.4.5`. O usuário autorizou integração e publicação. O CodeRabbit final não deixou achado crítico ou defeito confirmado pendente, e o subset funcional compatível passou. O CI completo com Supabase isolado continua obrigatório antes do merge; este parecer local não o declara concluído nem comprova publicação.

## Evidências

| Verificação | Resultado e alcance |
|---|---|
| `npm run lint` | PASS, exit 0 no snapshot final. ESLint específico dos dois arquivos E2E acrescentados depois também passou. |
| `npm run typecheck` | PASS, exit 0 no snapshot final. |
| `npm run test:coverage -- --no-file-parallelism --maxWorkers=1` | PASS, **1.404/1.404**, em **153 arquivos**. Cobertura: statements 69,91%, branches 61,06%, functions 67,14%, lines 73,29%; limites existentes aprovados. Inclui todos os testes unitários e a Agenda agora determinística. |
| API Next | Os casos de campanha numérica, `null` e array retornam 201, preservam o recibo e usam somente a RPC legada, sem `p_atribuicao`; arquivo de rota também está incluído na suíte completa final. |
| Build Next | PASS, exit 0 em **Next 16.4.5**, com catálogo fixture, `.next-playwright` e flags de teste; sem o alerta anterior de versão vulnerável. Não foram usadas credenciais de produção. |
| Playwright dedicado | PASS, **3/3**, em **26,3 s**, no build final: CTA do curso → checkout → payload/recibo; redirecionamento legado `checkout=1` → payload/recibo; query com canal duplicado → inscrição normal sem atribuição. Catálogo, revalidação de turmas e recibo são fixtures; nenhuma requisição do navegador sai do servidor local. |
| Contratos de dependências e runtime Workers | PASS: **47/47** de `npm run test:dependencies` e **6/6** de `npm run test:workers-runtime`. |
| `npm run test:db` | PASS em PostgreSQL 17/Supabase local descartável, migrations e seed reais: 31 arquivos, 580 asserções pgTAP, incluindo 31 novas de origem; quatro verificações de concorrência também passaram. Stack encerrada e removida. |
| Consumidor Resultados | Seis testes existentes aprovados. Prova adicional carregou `exportCampaignEnrollments` real, simulando somente a query do banco, e importou os arquivos no `CanalStore` real em diretório temporário: cada status foi importado duas vezes, mantendo um único `sales_id`, uma inscrição, origem LinkedIn/L01 e histórico de três estados. Nenhum estado operacional foi importado ou alterado. |
| CodeRabbit | Duas execuções concluídas com exit 0 e nenhuma `critical`: a primeira teve sete verificações condicionais; a final, no snapshot Next 16.4.5, teve cinco verificações. A fixture de teste Edge identificada na segunda foi corrigida para obedecer às máscaras do contrato público. Triagens abaixo. |
| Functional amplo com credenciais placeholder | Interrompido ao confirmar ambiente incompatível com a suíte de integração: 67 aprovados, 28 falhas, um interrompido, 16 skips e 263 não executados. Guardas de escrita bloquearam os testes administrativos; outras falhas vieram de Realtime/DNS placeholder e configuração de auth. O contrato hardcoded de campos do `admin-polish` foi atualizado para exigir os dois novos campos `readonly` e será revalidado no subset compatível. Não é declarado functional amplo aprovado localmente. |
| Subset funcional compatível | PASS, **14/14**, em **26,6 s**: dez contratos administrativos (`admin-polish`), uma página de documentação API e os três fluxos de origem. O contrato de edição administrativa agora exige explicitamente código e origem como `readonly`. |
| CI com Supabase isolado | Pendente, em acompanhamento pelo @devops. Os testes reais de checkout foram ampliados para persistência com e sem origem pela API Next e sucesso com origem pela Edge Function, sempre com guarda de ambiente isolado e cleanup. O CI com dados e Functions reais de teste é obrigatório antes do merge. |

Os testes de banco verificam permissões reais da `service_role`, negação para `anon`/`authenticated`, campos permitidos, turma correta, origem inválida ou ausente, timestamp inválido/antigo/futuro, duplicidade, preservação da confirmação e rollback de origem, inscrição, aluno e vaga. A migração mantém a RPC legada e sua transação.

O Playwright dedicado usa a UI e o transporte reais, interceptando persistência e catálogo remoto. A persistência real é coberta separadamente pela suíte de banco; o CI isolado executará também as duas entradas HTTP reais. O spec de fixture exige ambas as flags do build dedicado e fica explicitamente fora do bundle normal de integração, cujo catálogo vem do Supabase isolado. A suíte E2E completa não é declarada executada por estes três casos.

## Achados corrigidos

1. **Perda de origem na primeira montagem do checkout:** o hook de compatibilidade iniciava com query vazia e a normalização de turma sobrescrevia a URL antes de sua sincronização. O checkout agora aguarda essa leitura. A regressão usa o hook real em `pre-enrollment-query-sync.test.tsx`; o Playwright confirmou os quatro parâmetros e o horário no envio.
2. **Captura ausente em clique rápido no CTA:** a ação completa o timestamp quando o efeito de captura ainda não forneceu um. O teste do detalhe do curso e o Playwright cobrem o caminho.
3. **Lotes vazios por lista de espera:** a UI calculava lotes usando todas as inscrições, embora a exportação excluísse lista de espera. Agora uma contagem com os mesmos status exportáveis determina os lotes e oculta a ação quando não há registros elegíveis. Testes cobrem query, rota e UI.
4. **Fixtures de Agenda dependentes do dia:** o relógio do teste foi fixado antes das turmas da fixture, mantendo todas as asserções. O runtime da Agenda permaneceu intacto; os três casos e a suíte completa final passaram.
5. **Aviso de segurança de Next:** os quatro pacotes first-party foram fixados em `16.4.5`, a correção publicada no [comunicado oficial de novembro](https://nextjs.org/blog/november-2026-security-release) e na [release oficial](https://github.com/vercel/next.js/releases/tag/v16.4.5). A consulta ao endpoint oficial de advisories npm passou de `affected: true` em 16.4.1 para `affected: false` em 16.4.5; o build final não reproduziu o alerta. Detalhes em [remediação e triagem](../origem-inscricoes-next-security-20261204.md).

## Triagem das sete verificações do CodeRabbit

| Item | Conclusão verificada |
|---|---|
| Imports temporários de `.next-playwright` em `next-env.d.ts` | Efeito da geração de tipos pelo build dedicado; arquivo restaurado ao baseline, sem diff final. Typecheck normal aprovado. |
| Origem malformada poderia causar 400 | O schema aceita `unknown` e transforma valores inválidos em `undefined`; a API usa a RPC legada quando não há atribuição válida. A regressão final da rota passou com campanha numérica, `null` e array, todos com resposta 201. |
| `Confirmada` deveria sempre exportar `preregistered_on` | O campo é emitido quando há origem válida. A fixture da rota tem origem ausente e corretamente exporta `origin: null` sem esse campo. Testes de rota e read model aprovados. |
| Turma divergente poderia ser persistida | As duas entradas revalidam usando a turma efetivamente resolvida; a RPC exige correspondência. Casos de turma divergente passam nos testes de rota e banco. |
| Reimportação poderia mover a data de confirmação | O consumidor preserva `prior.changed_on` quando a referência já existe com o mesmo status (`resultados_turma.py`, linhas 269–270). O teste existente de reimportação cobre datas de observação diferentes. Datas sem histórico de confirmação representam observação, conforme a story. |
| Redirecionamento poderia ocorrer antes da captura | `CourseDetailClient` deriva a origem da query nativa durante a renderização; somente o horário é preenchido pelo efeito. O redirecionamento legado aguarda esse horário. O Playwright final confirmou o caminho; o CTA rápido recebeu a correção acima. |
| A RPC legada poderia retornar referência diferente | A última definição, em `20260929200000_enforce_class_enrollment_period.sql`, tem um único retorno, após `INSERT ... RETURNING codigo_confirmacao`. Não possui ramo de lista de espera; demais caminhos de erro lançam exceção. Código é `NOT NULL` e `UNIQUE`; suíte de banco aprovada. |

Nenhuma dessas verificações condicionais permaneceu como defeito confirmado no diff final revisado.

## Triagem do CodeRabbit final

Execução final pelo @devops no snapshot Next 16.4.5: cinco verificações, zero `critical`.

| Item | Decisão e evidência |
|---|---|
| Coerência do manifesto/lock em 16.4.5 (`major`) | Os quatro pacotes alterados resolvem exatamente 16.4.5 no manifesto e no lock; a árvore instalada foi conferida pelo @dev. A instalação congelada será novamente exigida pelo CI em checkout limpo. Nenhuma divergência encontrada. |
| Terminal do mock da contagem (`major`) | A query usa `.range(0, 0)` como terminal e o mock implementa `range` devolvendo o `count` correto. O teste de rota com total listado 151 e total exportável 75 passou, assim como a suíte completa. |
| Tipos temporários em `next-env.d.ts` (`minor`) | Arquivo restaurado depois do build dedicado e sem diff final; typecheck normal aprovado. |
| Cast da projeção SQL poderia ter schema Zod (`trivial`) | Sugestão de endurecimento, sem erro demonstrado. A projeção vem de colunas tipadas e constraints do banco; o endpoint já trata erro de exportação. Não se introduziu novo requisito de schema em runtime nesta entrega. |
| Fixture de sucesso Edge usava CPF/telefone sem máscara (`major`) | Achado válido no teste recém-acrescentado. Corrigido somente o payload sintético para CPF único mascarado e telefone `(61) 99999-0000`, correspondendo ao checkout e ao schema público vigente. Nenhuma aceitação de entrada foi ampliada no runtime. ESLint aprovado; sucesso HTTP/persistência será validado no CI isolado. |

## Rastreabilidade dos critérios

| Critério | Prova |
|---|---|
| AC1 — turma, UTM e captura sem novos campos | Helpers, teste do detalhe, teste de sincronização real e Playwright CTA/legado. |
| AC2 — descartar origem inválida/divergente | Helpers, formulário, rotas, pgTAP e Playwright de query ambígua. |
| AC3 — validação nas duas entradas e gravação atômica | Leitura das duas implementações, testes da API Next e pgTAP real da RPC. |
| AC4 — exibição e exportação autorizada | Read models/configuração, testes de UI e guard administrativo real com dependências mockadas; `no-store` preservado. |
| AC5 — lote, status, referência e campos permitidos | Testes de contagem/exportação/UI, referência estável no banco e prova com consumidor real. |
| AC6 — validação local com limites explícitos | Lint, tipos, suíte completa com cobertura, build, contratos de dependências/runtime e browser dedicados aprovados no snapshot final. CI isolado e publicação são etapas distintas. |

## Ressalvas e publicação

- O parecer inicial foi `CONCERNS`: duas falhas da Agenda e o alerta de Next foram reproduzidos e então resolvidos conforme o escopo ampliado pelo usuário. O resultado final acima substitui essa ressalva local; as asserções de Agenda não foram removidas.
- O `npm audit` passou de 33 para **32 entradas**; não está zerado. Permanecem 27 moderadas, quatro altas e uma crítica do inventário anterior. A [triagem documentada](../origem-inscricoes-next-security-20261204.md), conferida com advisories oficiais e o código, não identificou as condições específicas de exploração desses alertas altos/crítico no formulário/Worker publicado: cross-spawn depende de Windows/cmd.exe; o uso de DOMPurify não habilita `SAFE_FOR_TEMPLATES`; as cópias de `ws` identificadas pertencem a ferramentas. Isso não equivale a auditoria completa da aplicação nem a declarar essas dependências corrigidas.
- A migração deve preceder o código que consulta a nova coluna e chama a nova RPC. Merge e publicação dependem dos gates remotos da revisão e das verificações operacionais do @devops; não houve publicação no momento deste gate local.
- Recomenda-se `Ready for Review`, com o inventário residual e o escopo do parecer visíveis. Não há defeito funcional confirmado remanescente na atribuição implementada.

Logs locais desta execução: `/tmp/rh-attribution-lint.log`, `/tmp/rh-attribution-typecheck.log`, `/tmp/rh-attribution-unit.log`, `/tmp/rh-attribution-baseline-agenda.log`, `/tmp/rh-attribution-build.log`, `/tmp/rh-attribution-db-test.log`, `/tmp/rh-cursos-atribuicao-playwright.log` e `/tmp/rh-cursos-atribuicao-coderabbit.log`. Os testes novos permanecem no repositório para reprodução; os caminhos temporários não são evidência de produção.

Revalidação final: `/tmp/rh-attribution-release-{lint,typecheck,coverage,build,browser,dependencies,workers-runtime,e2e-lint,e2e-list,edge-fixture-lint,coderabbit,functional,public-subset}.log`. Next assessment: `/tmp/rh-cursos-atribuicao-next-security-assessment.json`; inventário antes/depois: `/tmp/rh-cursos-atribuicao-audit-{before,after}.json`.
