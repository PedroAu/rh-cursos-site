---
status: Ready for Review
epic: 22
story: "22.20"
title: "Readiness local e rollback; release sob autorização futura"
---

# Story 22.20 — Readiness local e rollback; release sob autorização futura

## Status

**Ready for Review local no escopo original.** Candidato, manifesto, runbook e ensaio local de rollback concluídos. Em 27/10/2026, após autorização direta posterior do usuário, G4 foi executado e a release técnica passou; o review gate humano desta story não é promovido automaticamente a `Done`.

## Executor Assignment

```yaml
executor: "@devops"
quality_gate: "@qa"
quality_gate_tools:
  - identificação local do SHA/artefato candidato
  - revisão do runbook e ensaio de rollback local/review
  - conferência de ambiente e variáveis sem revelar segredos
  - validação documental e de escopo
```

**Apoio:** `@architect` para rollback/artefato, `@po` para pendências e `@dev` para produzir evidência local. `@devops` não deve executar ações remotas nesta autorização.

## Story

**Como** equipe responsável pela entrega,
**quero** preparar e ensaiar localmente o artefato e o rollback da identidade RH,
**para** apresentar um pacote concreto e revisável antes de solicitar autorização separada para publicar.

## Contexto e valor

G3 comprova o conjunto integrado no ambiente validado, mas não autoriza release. Esta story documenta o candidato, confere pré-condições, ensaia rollback de apresentação/artefato e reúne evidências para revisão humana. Nenhum `git push`, PR, workflow remoto, deploy, migração, publicação ou smoke em produção é executado. G4/G5 ficam explicitamente abertos para uma futura autorização sobre um SHA/artefato concreto.

## Dependências e fontes

- **Bloqueante:** Story 22.19 concluída com G3 aprovado no mesmo SHA/estado candidato.
- Gates G4/G5 e comandos existentes: [`docs/architecture/plano-implementacao-identidade-rh-2026-10.md`](../architecture/plano-implementacao-identidade-rh-2026-10.md).
- Critérios de readiness/rollback da épica: [`docs/epics/epic-22-identidade-rh-publico-admin-portais.md`](../epics/epic-22-identidade-rh-publico-admin-portais.md).
- Decisões e exclusões G0: [`docs/design-system/decisoes-e-equivalencia-identidade-rh.md`](../design-system/decisoes-e-equivalencia-identidade-rh.md).
- Registro de G3 produzido por Story 22.19.

## Acceptance Criteria

1. **Candidato local identificado**
   - SHA Git ou, se o checkout ainda estiver sujo, HEAD + digest/manifesto exato dos arquivos da Épica 22 é registrado sem atribuir diffs alheios.
   - Versões de Node/npm, build, data, ambiente, comandos e resultados G3 são vinculados ao mesmo candidato.
   - O documento não chama o candidato de publicado, produção ou release concluído.

2. **Artefato de build reproduzível localmente**
   - O build candidato pode ser reproduzido com os comandos/configuração documentados, sem baixar assets não rastreados nem depender de segredos impressos.
   - Hash/identificador do artefato local ou de revisão é registrado quando disponível.
   - Ausência de ambiente/credencial/artefato é pendência explícita, não PASS.

3. **Runbook de publicação preparado, sem execução**
   - O runbook referencia os workflows existentes, ordem de gates, responsáveis, variáveis necessárias por nome e verificações pré/pós-release.
   - Segredos e valores sensíveis não são copiados para documentação/log.
   - Comandos remotos, `git push`, PR, dispatch, deploy e publicação são descritos como passos futuros condicionados à autorização; não são executados nesta story.

4. **Rollback ensaiado localmente ou em ambiente de revisão autorizado**
   - Retirar `data-rh-ui="v3"`/ativação temática restaura o baseline autorizado sem alterar dados, APIs ou schemas.
   - O procedimento para reusar o artefato estável anterior é documentado e ensaiado sem promover nada a produção.
   - Evidência registra duração, responsável, pré-condições, resultado e limitações do ensaio.

5. **Critérios de reversão definidos**
   - Erro de sessão/RBAC, falha de pré-inscrição, perda de persistência, quebra de navegação, regressão material de acessibilidade/performance ou indisponibilidade relevante têm sinal e ação definidos.
   - Janela, owner e fonte de observação são registrados; valores dependentes de baseline real permanecem pendentes até medição autorizada.
   - Rollback reverte apresentação/artefato e preserva inscrições, leads, conteúdo e pagamentos.

6. **Pendências e decisão de publicação explícitas**
   - Checklist lista toda pendência aberta de produto, UX, QA, arquitetura, ambiente e operação.
   - G4 permanece `NOT RUN / AWAITING USER AUTHORIZATION`; G5 permanece `NOT RUN / REQUIRES RELEASE`.
   - A próxima decisão apresenta ao usuário o SHA/artefato, evidências G3, rollback e riscos concretos.

7. **Verificação local sem efeitos externos**
   - Somente comandos read-only/local ou ensaio em ambiente de revisão já autorizado são executados.
   - `verify:workers`, smoke público de produção, workflows GitHub/Cloudflare e qualquer mutação remota não são executados.
   - Nenhum dado de produção é escrito ou usado como fixture.

8. **Documentação e proveniência coerentes**
   - Runbook/evidência distinguem G3 aprovado, Ready for Review local, G4 aguardando autorização e G5 futuro.
   - Links, hashes, comandos e owners são verificáveis; documentos históricos não são promovidos como evidência atual.
   - File List final contém apenas materiais preparados nesta story.

9. **Exclusão estrita da LP Departamento Pessoal do Zero**
   - Nenhum arquivo dos prefixos protegidos é lido, alterado, testado, renderizado ou capturado.
   - O ensaio de rollback prova o mecanismo pelos wrappers autorizados e análise estática, sem visitar a campanha.
   - Nenhum baseline/fixture/monitor da LP é criado.

10. **Resultado limitado a Ready for Review local**
    - QA e arquitetura revisam o pacote local e o ensaio de rollback.
    - A story não marca `Ready for release`, `Released`, G4 ou G5 como concluídos.
    - Deploy/publicação exigirá autorização direta futura e execução por `@devops` sobre o candidato aprovado.

## Tasks / Subtasks

- [x] **1. Consumir G3 e identificar candidato** (AC: 1, 2, 6)
  - [x] Conferir relatório 22.19, SHA/estado, versões e File Lists.
  - [x] Gerar manifesto/digest local se o checkout não permitir SHA único sem ambiguidade.
  - [x] Registrar toda falha/SKIP/limitação remanescente.

- [x] **2. Documentar build e runbook futuro** (AC: 2, 3, 7, 8)
  - [x] Registrar comandos locais reproduzíveis e identificador do artefato.
  - [x] Referenciar workflows existentes sem editá-los/dispará-los.
  - [x] Listar variáveis por nome e evitar exposição de segredo.

- [x] **3. Ensaiar rollback sem produção** (AC: 4, 5, 9)
  - [x] Exercitar retirada do wrapper/tema em superfície autorizada local/review.
  - [x] Confirmar que dados, APIs e schemas não são revertidos.
  - [x] Documentar artefato estável, passos, duração, owner e limitações.

- [x] **4. Preparar checklist de decisão futura** (AC: 5, 6, 10)
  - [x] Consolidar critérios de reversão, monitoramento e pendências.
  - [x] Marcar G4/G5 como não executados e dependentes de autorização.
  - [x] Preparar pacote de revisão com SHA/manifesto, G3, visual, rollback e riscos.

- [x] **5. Validar documentação e escopo** (AC: 7, 8, 9, 10)
  - [x] Validar links/hashes, `git diff --check` e coerência de estados.
  - [x] Confirmar ausência de comandos remotos, produção e paths protegidos.
  - [x] Emitir somente veredito Ready for Review local.

## Dev Notes

- `.github/workflows/ci.yml`, `production-pipeline.yml` e `deploy-frontend.yml` são fontes de leitura para o runbook, não alvos de modificação ou execução nesta story.
- `npm run verify:workers` é pós-release; não executar antes de publicação autorizada.
- O rollback do wrapper é de apresentação. Não usar `git reset`, apagar dados ou reverter schema.
- Em checkout sujo, um SHA sozinho não identifica o candidato; gerar manifesto/digest dos arquivos relevantes.
- A autorização atual permite preparar e testar localmente, não publicar.

## Testing

1. **Reprodutibilidade:** executar build/gates locais do candidato e comparar digest/versões com G3.
2. **Rollback:** retirar/reaplicar wrapper em superfície autorizada local/review e verificar baseline, foco e jornada sem mutação.
3. **Documentação:** validar links, hashes, owners, comandos e estados G3/G4/G5.
4. **Segredos:** revisar que documentação/logs contêm apenas nomes de variáveis, nunca valores.
5. **Escopo externo:** provar por log de comandos que não houve push/PR/workflow/deploy/smoke produção.
6. **Guarda da LP:** análise estática e File List; nenhum teste/render/captura da campanha.
7. **Gates locais mínimos:** `git diff --check`, `npm run validate-design-system`, build/artefato candidato conforme 22.19 e validador de links/documentos adotado pelo repositório.

## 🤖 CodeRabbit Integration

> **CodeRabbit Integration**: Disabled
>
> QA e arquitetura revisam o pacote local. Qualquer release futuro segue autoridade exclusiva de `@devops` e autorização do usuário.

## File List inicial

### Criado nesta preparação

- `docs/stories/2026-10-08-epic22-story20-readiness-rollback-release.md`

### Alvos previstos para a implementação da story

- `docs/qa/epic22-readiness-local.md` — evidência nova do candidato, se adotada.
- `docs/guides/release-identidade-rh.md` — runbook novo de publicação futura e rollback, se adotado.
- Manifesto/digest local de arquivos da Épica 22 em `docs/qa/` quando o checkout não tiver um SHA limpo.
- Relatório G3 da Story 22.19, somente para vincular/corrigir referências factuais.

### Fontes somente leitura; não modificar nem executar

- `.github/workflows/ci.yml`
- `.github/workflows/production-pipeline.yml`
- `.github/workflows/deploy-frontend.yml`
- `scripts/verify-workers-deploy.js`

### Fora do File List e proibido

- `src/features/public/landing-pages/departamento-pessoal-do-zero/**`
- `app/lp/departamento-pessoal-do-zero/**`
- Runtime de negócio, APIs/schemas/RLS, credenciais, workflows, produção, deploy e publicação.

## Definition of Done da story original

- [x] Story 22.19 concluída com G3 aprovado e referenciado.
- [x] AC1–AC10 evidenciados localmente.
- [x] Candidato/manifesto, build e rollback são concretos e revisáveis.
- [x] G4 e G5 permanecem `NOT RUN`, aguardando autorização futura.
- [x] Nenhuma ação remota/produção e nenhuma leitura/alteração/teste/captura da LP.
- [x] Resultado final desta story é **Ready for Review local**.
- [x] File List final atualizado.

## Dev Agent Record

### Agent Model Used

GPT-6 (Codex) — readiness e rollback local.

### Debug Log References

- Build ID `llZaKfjtvAKWYV51QFLd5`; árvore `.next` com 670 arquivos e SHA-256 agregado `2e047904a9e69d24aa4ad49b9fdddc6b9e7b63d26b78541601ea81b1fe7766c5`.
- Arquivo local `/tmp/epic22-candidate-next-final.tar.gz`, SHA-256 `941b38baae8c2f4d8f5575ddbb2f0db96cdf858b93265e3bee34136510e8575f`.
- Extração reproduziu o mesmo digest da árvore; o artefato restaurado respondeu HTTP 200 em `/`, `/cursos` e `/login` no ensaio.
- Retirada local de `data-rh-ui="v3"` restaurou tokens/fonte do baseline e manteve o conteúdo principal.
- Evidência: `docs/qa/epic22-readiness-local.md` e `docs/guides/release-identidade-rh.md`.

### Completion Notes da story original (08/10/2026)

- O checkout sujo é identificado por HEAD base mais manifesto de arquivos e hashes; nenhum diff alheio é atribuído ao candidato.
- O rollback de escopo visual e a mecânica de arquivar/restaurar o mesmo candidato foram comprovados localmente.
- Não havia artefato estável anterior de produção disponível para um ensaio completo; sua identificação e validação são pré-condições de G4.
- G4 permanece `NOT RUN / AWAITING USER AUTHORIZATION`; G5 permanece `NOT RUN / REQUIRES RELEASE`.
- Nenhum comando remoto, produção, deploy, publicação, `verify:workers` ou smoke de produção foi executado.

### File List

- `docs/qa/epic22-readiness-local.md`
- `docs/qa/epic22-candidate-manifest.json`
- `docs/guides/release-identidade-rh.md`
- `docs/qa/epic22-g3-identidade-rh.md`
- `docs/stories/2026-10-08-epic22-story20-readiness-rollback-release.md`

## QA Results (veredito original de 08/10/2026)

**PASS para readiness local / Ready for Review.** O candidato, hashes, build, runbook e ensaio de rollback são revisáveis. O ensaio restaurou o mesmo candidato local, não um artefato anterior de produção. G4/G5 continuam `NOT RUN`; release exige autorização direta futura.

## Registro pós-story — release autorizada de 27/10/2026

Este registro não altera retroativamente os acceptance criteria nem o veredito da story original. A autorização futura prevista pela story foi concedida depois de seu encerramento local e executada por `@devops`.

- commit publicado: `91ec57653f0c27a713e86d584a7dd0d0c011d11a`;
- Git tree publicado e candidato local: `c4c7c23e99e69ac4f344c07a926dd8bd73bdd473`;
- pipeline: [40532481861](https://github.com/PedroAu/rh-cursos-site/actions/runs/40532481861), `success`;
- migrations remotas sincronizadas até `20261027112000`;
- Worker ativo: `d76f8304-286f-4ff1-bc68-b17d02d82ecb`;
- Edge Functions `admin-resources`, `leads` e `enrollments` ativas nas versões 109, 86 e 88;
- smoke seguro pós-release aprovado;
- rollback de frontend agora possui versão anterior identificada: `22023b9b-e845-4b98-af45-a36f64478005`;
- nenhuma cobrança ou mensagem real foi criada.

Evidência completa: [registro consolidado da release](../qa/release-production-2026-10-27.md).

## Change Log

| Data | Versão | Descrição | Autor |
|---|---:|---|---|
| 2026-10-08 | 0.1 | Story formal criada para candidato local, runbook e rollback ensaiado, mantendo G4/G5 e publicação fora do escopo atual. | @sm (River) |
| 2026-10-08 | 1.0 | Readiness local concluída com manifesto, runbook e rollback ensaiado; G4/G5 mantidos NOT RUN. | @devops / @qa (Codex) |
| 2026-10-27 | 1.1 | Registro factual pós-story: G4 autorizado, release técnica executada e G5 técnico imediato aprovado; review gate humano e homologação comercial permanecem abertos. | @devops (Codex) |
