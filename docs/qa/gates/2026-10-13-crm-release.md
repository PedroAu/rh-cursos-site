# CRM-01 — validação da publicação

## Candidato

- Base publicada: `4e5ca319a9d1ecc552c879090542316e4b621812`.
- Branch isolada: `codex/crm-operacao-release-20261013`.
- Destino: `https://www.rhcursos.com.br/admin/crm/`.
- Banco: projeto Supabase `hwpsrujkxjhmmwphqdlz`.
- Reversão de apresentação: Worker `9c0127be-8f32-445b-acc7-dc0132b52a7c`. A reversão preserva tabelas e auditoria CRM.
- Autorização: usuário solicitou explicitamente aplicar a migração, validar com sessão real e publicar em 13/10/2026.

## Escopo

A versão foi preparada sobre a base publicada, copiando apenas CRM, sua navegação, contratos e testes. Alterações de outros trabalhos na árvore original não entram nesta publicação. A atualização pontual transitiva `proxy-addr` 2.0.7 → 2.0.8 elimina o achado crítico preexistente [GHSA-jqcg-44mw-7w3h](https://github.com/advisories/GHSA-jqcg-44mw-7w3h), sem alterar dependências diretas.

## Evidências concluídas

- Build completo Next.js e empacotamento OpenNext: PASS, com variáveis públicas de produção e secrets mantidos no Worker.
- Suíte completa final do candidato: 135 arquivos, 1.150 testes unitários PASS; lint sem erros (um aviso preexistente em CourseCheckout), TypeScript PASS.
- Lint, TypeScript, contrato visual, OpenAPI lint e drift de 28 rotas: PASS.
- Dry-run Worker: 2504,80 KiB gzip, dentro do limite de 3 MiB.
- Secrets exigidos do Worker: seis nomes presentes; valores não extraídos.
- Scan de secrets dos 33 arquivos alterados e do spec autenticado real: PASS.
- Auditoria de dependências após correção: zero críticos; 29 altos e sete moderados herdados da base, fora das novas dependências CRM. Não representa ausência de vulnerabilidades no projeto inteiro.

## Revisão automatizada e decisões

CodeRabbit encontrou zero problemas críticos/altos, três menores e três triviais. Os ajustes de limites de campo e diagnóstico HTTP do CLI são tratados no candidato. A sugestão de gerar novo UUID automaticamente após conflito de criação não foi aplicada: um primeiro commit confirmado no banco pode ter perdido a resposta; trocar UUID no retry pode duplicar a oportunidade. Mantém-se a chave de idempotência e recuperação humana com releitura. Validação de origem antes do guard e pré-validação de UUID no SQL são sugestões opcionais; a implementação já recusa origens incorretas e mapeia UUID inválido para 400.

## Banco e revisão final

- Migração final: `20261013120000_crm_operacao_comercial.sql`, SHA-256 `9cfd2a1b587ac2cdf15a313cc0b21c6210c2644ccf80179ec7026f413515764b`.
- Helper específico CRM confere perfil, metadata Auth e garantia MFA; AAL2 válido ou AAL1 sem fator verificado. RLS e cinco RPCs usam a mesma regra.
- pgTAP: 81/81 PASS. Concorrência real: uma gravação confirma, outra recebe conflito 40001.
- Backup privado de schema e dados preservado em `/Users/pedroaugusto/.codex/backups/rh-cursos/crm-20261013`, fora do Git, com acesso restrito.
- Segunda revisão CodeRabbit: zero críticos/altos e cinco menores; documentação reconciliada no fechamento. Salvamento sem alteração pode registrar evento vazio e incrementar versão; otimização de ausência de mudança fica fora deste release, sem ignorar os conflitos de edição.

## Migração aplicada em produção

Aplicada somente `20261013120000_crm_operacao_comercial.sql` no projeto autorizado. Pós-verificação confirmou registro da migração, RLS nas três tabelas, policies com garantia MFA, privilégios das cinco RPCs, ausência de DML direto, seis funções com search_path seguro e trigger de auditoria imutável. As três tabelas iniciaram vazias. Backups privados tiveram hashes verificados antes da aplicação.

## Sessão real em ambiente isolado

Quatro jornadas reais, sem mocks de Auth/PostgREST/SSR, passaram (zero skips): criação/edição persistidas, conflito concorrente 200/409, atividade/conclusão/reabertura, autoria dos eventos e leitura de Leads; proteção sem sessão; recusa de aluno/instrutor no HTTP e banco; MFA AAL1 bloqueado e login TOTP/AAL2 aceito. Next normaliza endereços de loopback; o teste usa localhost consistente, mantendo o guard de origem de produção inalterado.

Reexecução pelo comando padrão `npm test -- tests/crm-real-session.spec.ts --project=functional`: TypeScript, build Next completo e quatro jornadas PASS (zero skips, 49,5 s de teste).

## Publicação confirmada

- Commit do runtime: `33d64fb`.
- Worker publicado: `5ad3c4cb-5f14-4f47-9942-a405e2f5cb0d`, 100% do tráfego, domínio `https://www.rhcursos.com.br/admin/crm/`.
- `npm run verify:workers`: PASS. Homepage 200 com headers de segurança; admin sem sessão 307; apex 308 para canônico.
- CRM sem sessão: página 307; APIs de carteira/histórico 401 com no-store.
- Sessão administrativa real no domínio: CRM carregou as cinco visões, carteira vazia real, contatos existentes e formulário Nova oportunidade com opções reais. Formulário cancelado sem criar dados empresariais de teste.
- Gravações e MFA foram exercitados no ambiente isolado. Nenhuma comunicação externa foi enviada.
- Evidência visual: `site_1.0/outputs/crm-operacao-2026-10-13/release/crm-producao.jpg`.
- Código disponível na [PR 58](https://github.com/PedroAu/rh-cursos-site/pull/58); publicação executada pelo CLI. A PR permanece aberta para revisão/CI, sem afirmar merge concluído.

## Limites registrados

Backups exportados e hashes conferidos, sem ensaio de restauração. A dívida de dependências herdada permanece acima. O CRM novo inicia sem oportunidades; contatos existentes são preservados e podem ser associados às novas vendas. A equivalência funcional com Salesforce, HubSpot e Pipedrive não é uma promessa de paridade integral.
