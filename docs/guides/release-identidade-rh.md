# Runbook de release — identidade RH Cursos

Este runbook preserva o procedimento de release da Épica 22 e agora registra a primeira execução autorizada. A release técnica de 27/10/2026 está documentada em [`release-production-2026-10-27.md`](../qa/release-production-2026-10-27.md). O procedimento abaixo continua sendo o contrato para novas publicações e rollbacks; não autoriza automaticamente uma release futura.

## Responsabilidades

| Etapa | Responsável | Resultado esperado |
| --- | --- | --- |
| G3 local | QA + arquitetura + UX/produto | Candidato identificado, gates e diferenças documentados |
| Decisão G4 | Usuário + `@devops` | Autorização sobre um commit/artefato concreto e rollback verificável |
| Release | `@devops` | Workflows oficiais executados sobre o candidato aprovado |
| G5 | `@devops` + QA | Workers, smoke público de leitura e monitoramento documentados |
| Rollback | `@devops`, com decisão do owner da release | Artefato anterior restaurado sem reversão de dados |

## Pré-condições de G4

- O working tree aprovado foi transformado em commit/artefato imutável e corresponde aos hashes de [`epic22-candidate-manifest.json`](../qa/epic22-candidate-manifest.json).
- [`epic22-g3-identidade-rh.md`](../qa/epic22-g3-identidade-rh.md) e [`epic22-readiness-local.md`](../qa/epic22-readiness-local.md) foram revisados.
- O artefato estável anterior está identificado por versão e hash, disponível para reimplantação e validado em ambiente de revisão.
- As limitações de leitor de tela/zoom nativo e Lighthouse receberam decisão humana.
- Não existem mudanças não manifestadas no candidato.
- A autorização do usuário cita o candidato concreto e permite publicação.

## Workflows oficiais

Usar os fluxos já existentes, sem duplicar lógica:

- `.github/workflows/ci.yml` para qualidade, banco, documentação de API, budgets e suites autorizadas.
- `.github/workflows/production-pipeline.yml` para o pipeline de produção e seu despacho manual controlado.
- `.github/workflows/deploy-frontend.yml` para o deploy de frontend/Workers e a verificação posterior prevista pelo repositório.

Antes da execução, revisar no próprio workflow sua ordem, branch/ref, environment protection e inputs. Qualquer comando de push, PR, dispatch ou deploy só deve ser executado depois de G4 autorizado.

## Variáveis por nome

Conferir presença e escopo sem copiar valores para logs ou documentos:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SUPABASE_FUNCTIONS_URL`, quando exigida pelo ambiente
- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_GA_MEASUREMENT_ID`
- `AUTH_SESSION_SECRET`
- `SUPABASE_ACCESS_TOKEN`
- `SUPABASE_PROJECT_REF`
- `SUPABASE_DB_PASSWORD`
- `SUPABASE_SERVICE_ROLE_KEY`
- `EXTRA_ALLOWED_ORIGINS`
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
- `DEPLOY_CANONICAL_URL`

Para E2E isolado, conferir também os nomes `E2E_SUPABASE_URL`, `E2E_SUPABASE_FUNCTIONS_URL`, `E2E_SUPABASE_PUBLISHABLE_KEY`, `E2E_SUPABASE_SERVICE_ROLE_KEY`, `E2E_AUTH_SESSION_SECRET`, `E2E_SUPABASE_PROJECT_REF` e `PRODUCTION_SUPABASE_PROJECT_REF`.

## Sequência padrão de publicação

1. Fixar commit, build ID, manifesto e hash do artefato candidato.
2. Reexecutar CI sobre o commit imutável, mantendo os prefixos protegidos fora dos testes da Épica 22.
3. Confirmar o artefato anterior e ensaiar sua restauração no ambiente de revisão.
4. Obter G4 explícito do usuário.
5. Executar o pipeline oficial e registrar a execução, o artefato e o owner.
6. Executar `verify:workers` apenas depois do deploy.
7. Fazer smoke público somente de leitura em `/`, `/cursos`, `/login` e uma rota autorizada por papel, conforme credenciais e política do ambiente.
8. Observar erros, disponibilidade, autenticação/RBAC, pré-inscrição, persistência e Web Vitals durante a janela definida no G4.
9. Fechar G5 com evidência ou iniciar rollback.

## Sinais de rollback

| Sinal | Fonte | Ação |
| --- | --- | --- |
| Erro de sessão, papel ou acesso cruzado | logs/monitoramento e smoke autorizado | interromper expansão, preservar evidência e restaurar o artefato anterior |
| Pré-inscrição sem persistência ou confirmação incorreta | telemetria da API e jornada controlada | bloquear a jornada e restaurar o artefato; não apagar inscrições |
| Perda de persistência em admin | logs da API e operação controlada | suspender mutações e restaurar o artefato; manter banco intacto |
| Navegação ou página crítica indisponível | monitor HTTP e smoke | restaurar o artefato anterior |
| Regressão material de acessibilidade | revisão humana/Axe em produção autorizada | corrigir imediatamente ou restaurar conforme severidade |
| Regressão material de LCP/CLS/erros | Web Vitals e observabilidade da janela | comparar com baseline aprovado e restaurar se o limiar definido em G4 for excedido |

Os limiares de campo, duração da janela e canais de observação precisam ser definidos no G4 a partir do ambiente real. INP não deve ser aprovado por Lighthouse de laboratório.

## Procedimento de rollback

1. Suspender novas alterações e registrar horário, sintomas, release e owner.
2. Selecionar o artefato estável anterior pelo hash aprovado; nunca usar apenas “último” ou um diretório mutável.
3. Reimplantar o artefato anterior pelo workflow oficial.
4. Não reverter banco, RLS, inscrições, leads, conteúdo ou pagamentos como parte do rollback visual. Migrações exigem plano próprio.
5. Verificar sessão/RBAC, navegação, `/`, `/cursos`, `/login`, pré-inscrição controlada e páginas administrativas autorizadas.
6. Executar `verify:workers` e smoke somente depois da restauração no ambiente.
7. Registrar resultado, duração, dados preservados e decisão sobre nova tentativa.

Como contenção local da apresentação, a remoção de `data-rh-ui="v3"` do wrapper autorizado restaura os tokens herdados. Isso é um mecanismo técnico de escopo, não substitui a reimplantação do artefato anterior em produção.

## Estado atual

- G3: **PASS local**.
- Readiness do candidato: **PASS**, com Git tree local idêntico ao publicado.
- G4: **AUTHORIZED AND EXECUTED** em 27/10/2026 para `91ec57653f0c27a713e86d584a7dd0d0c011d11a`.
- G5 técnico imediato: **PASS** para pipeline, migrations, deploy, Edge Functions e smoke seguro.
- G5 comercial/humano: **OPEN** para cobrança e envio reais parametrizados, janela de observação e sign-off humano.
- Deploy e publicação: **executados** no [run 40532481861](https://github.com/PedroAu/rh-cursos-site/actions/runs/40532481861).
