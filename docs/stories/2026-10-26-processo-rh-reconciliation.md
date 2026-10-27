# Reconciliação do guia Processo da RH

Status: Done e publicada em produção em 27/10/2026. A funcionalidade é informativa e não executa ações operacionais.

## Escopo confirmado

- [x] Rota protegida `/admin/processo` herdando o layout administrativo.
- [x] Oito etapas estáveis em modelo único, compartilhado por UI e CLI.
- [x] Seleção por `?etapa=<slug>`, fallback seguro e preservação dos demais parâmetros.
- [x] Menu exclusivo do admin e atalho na visão geral.
- [x] Atalhos somente para módulos existentes; sem cadastros, publicações, mensagens ou decisões simuladas.
- [x] Conteúdo diferencia interesse, confirmação, recebimento, capacidade e decisão humana.
- [x] CLI `node scripts/processo-rh.mjs` disponível sem browser, sessão ou banco.
- [x] Testes focados de conteúdo, URL, menu e CLI: 5/5 PASS.

## Limites

A seleção indica apenas consulta ao guia; não representa progresso de turma, aprovação, recebimento ou execução. A story histórica de 2026-10-07 continua preservada no checkout original como evidência de origem, mas suas limitações antigas de lint/build foram superadas pelos gates verdes do candidato atual. O mesmo Git tree foi publicado posteriormente pelo [pipeline 40532481861](https://github.com/PedroAu/rh-cursos-site/actions/runs/40532481861); a publicação não transforma a superfície informativa em execução operacional.
