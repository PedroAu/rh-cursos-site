# Publicação da origem das inscrições

Data: 04/12/2026. Responsável: @devops Gage. Story: [Origem de inscrições por turma](../stories/2026-12-03-origem-inscricoes.md).

## Autorização e escopo

O usuário autorizou resolver as pendências de QA, integrar à `main` e publicar o site, incluindo a migração do banco. A execução usa o worktree isolado `atribuicao-pre-inscricao-20261204`, preservando as alterações do checkout principal.

Estado deste registro: **candidato local aprovado; preparação do PR e do ambiente de integração**. Nenhuma migração ou publicação de produção foi executada no preflight.

## Baseline verificado

- Repositório: `PedroAu/rh-cursos-site`, remoto HTTPS. `origin/main` em `08e7089a54cc52c1118a0a1c47b1aadc0db553de`.
- Último deploy de produção: [Production Pipeline 42401963591](https://github.com/PedroAu/rh-cursos-site/actions/runs/42401963591), `workflow_dispatch`, concluído com sucesso no mesmo commit.
- GitHub CLI autenticado para o repositório privado. O conector GitHub retorna 404 neste repositório; ações de release usam o CLI.
- A API de branch protection e rulesets retorna 403 por indisponibilidade no plano do repositório privado. Isso não substitui os gates: o release usará PR, checks concluídos e merge sem force.
- Os ambientes `production` e `e2e` existem, com os secrets necessários listados por nome e sem regra de aprovação pendente. Valores secretos não foram lidos ou registrados.

## Preflight do banco em produção

Consulta de metadados pelo conector Supabase, sem dados pessoais:

- Projeto `site`, ref `hwpsrujkxjhmmwphqdlz`, estado `ACTIVE_HEALTHY`, PostgreSQL 17.
- 73 migrações aplicadas e 74 arquivos locais; nenhum registro remoto sem arquivo correspondente.
- Única pendência: `20261203180000_inscricao_origem_campanha.sql`.
- A coluna `public.inscricao.origem_campanha` e a RPC `public.registrar_inscricao_publica_com_origem(...)` ainda não existem no preflight, conforme esperado.
- Não há migração pendente de outro trabalho no candidato.

## Sequência de integração e publicação

1. Desenvolvimento resolve as fixtures de Agenda e o alerta do Next.js; QA executa os gates finais, incluindo o fluxo em navegador.
2. DevOps revisa o diff, registra o commit, envia a branch e abre o PR.
3. Aguardar CI do PR: verificações estáticas, cobertura, banco descartável, E2E em Supabase isolado e demais contratos do repositório. O ambiente de testes escritos precisa continuar distinto de produção.
4. Integrar à `main` somente com os checks aprovados e o head esperado. Atualizar as refs remotas sem alterar o checkout principal sujo.
5. Disparar `production-pipeline.yml` em `main`. O push, isoladamente, não publica: os jobs de migração/funções/frontend exigem `workflow_dispatch`.
6. Confirmar ordem e resultado: CI seguro de produção → migração → Edge Functions → frontend Cloudflare Workers.
7. Conferir o histórico de migrações e os metadados da coluna/RPC/permissões em produção; verificar site público, proteção do admin e versão do Worker. Não criar inscrição fictícia em produção para essa verificação.

## Rollback e preservação

A migração é aditiva e o fluxo sem origem mantém a RPC anterior. Se for necessário reverter o código, republicar o commit de baseline já verificado, preservando a coluna e os registros de origem. Não apagar dados nem reverter o histórico de migração automaticamente. Uma falha antes do frontend deve ser investigada na etapa específica da pipeline, sem publicar código dependente de migração ausente.

## Execução e confirmação

### Candidato local e ambiente de integração

- QA local: lint, tipos, build Next `16.4.5`, cobertura com 1.404 testes, 47 contratos de dependências, seis contratos Worker e três fluxos em navegador aprovados. Detalhes e limites no [gate local](gates/origem-inscricoes-20261204.md).
- Subconjunto funcional compatível com fixtures: 14/14 aprovados em 26,6 s — dez contratos de administração, documentação da API e três fluxos de origem. O ajuste de `admin-polish.spec.ts` preserva a lista exata de campos e acrescenta os dois campos de contexto somente leitura.
- A tentativa funcional ampla com placeholders foi interrompida ao encontrar guardas corretas de ambiente real, autenticação e DNS de Realtime. Seu resultado parcial não é PASS e não substitui o CI com Supabase isolado; nenhuma guarda foi enfraquecida.
- CodeRabbit final: execução concluída com cinco verificações, nenhuma `critical`. QA tria o payload mascarado da fixture Edge e as verificações condicionais de lockfile, mock de contagem e arquivo de tipos gerado; a sugestão de schema adicional no exportador é reforço de tipagem, sem defeito funcional demonstrado.
- O projeto de testes existente `site-teste` (`rajjoakjkmmzcwtabuxx`) estava `INACTIVE`. Foi solicitada sua restauração, sem criar projeto ou alterar plano/recursos. A resposta foi aceita e o estado passou a `COMING_UP`; o CI com escrita aguarda `ACTIVE_HEALTHY`.

Os identificadores do PR, commits e runs, resultados de migração e verificações externas serão acrescentados após as respectivas etapas, distinguindo preparação de estado publicado.
