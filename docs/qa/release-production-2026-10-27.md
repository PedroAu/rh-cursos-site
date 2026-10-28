# Release de produção — 27/10/2026

## Estado

**Release técnica publicada e validada.** A autorização direta do usuário para deploy, migrations remotas, configuração de secrets, implantação técnica das integrações de pagamentos e envios e publicação foi executada em 27/10/2026. Essa autorização não incluiu efeitos comerciais reais: nenhuma cobrança nem mensagem real foi criada porque não foram fornecidos produto/valor/pagador nem canal/destinatários/conteúdo. Esses dois gates continuam abertos.

## Identidade imutável

| Item | Evidência |
| --- | --- |
| Branch publicada | `main` |
| Commit publicado | `91ec57653f0c27a713e86d584a7dd0d0c011d11a` |
| Git tree | `c4c7c23e99e69ac4f344c07a926dd8bd73bdd473` |
| Candidato local | `b78da31e9c5eb98e47826feb2f483bed0a2583ea`, working tree verificado limpo antes deste registro pós-release |
| Equivalência | o candidato local e `origin/main` possuem o mesmo Git tree |
| Pipeline de produção | [run 40532481861](https://github.com/PedroAu/rh-cursos-site/actions/runs/40532481861), `success` |
| CI integral anterior no mesmo conteúdo | [run 40530109259](https://github.com/PedroAu/rh-cursos-site/actions/runs/40530109259), `success` |

## Gates executados

O pipeline de produção concluiu com sucesso:

1. detecção de escopo;
2. secret scanning, checks estáticos, testes unitários, banco, performance, documentação e componentes AWS;
3. smoke público somente leitura;
4. aplicação de migrations remotas;
5. build e deploy do frontend no Cloudflare Workers;
6. conferência de secrets obrigatórios e rotas do Worker;
7. configuração de secrets das Edge Functions;
8. deploy das Edge Functions.

A CI integral anterior, executada sobre o mesmo conteúdo publicado, registrou:

- Vitest: 147 arquivos e 1.281 testes aprovados;
- pgTAP: 30 arquivos e 538 testes aprovados;
- Playwright integral: 138 testes executados e aprovados; os demais casos da matriz foram `skipped` pelas condições declaradas da suíte, sem falhas;
- build, acessibilidade, performance, documentação, segurança e E2E isolado aprovados.

### Revalidação local pós-release deste registro

- lint e TypeScript: PASS;
- Vitest com cobertura: 147 arquivos e 1.281 testes aprovados, zero falhas;
- pgTAP em Supabase local efêmero: 30 arquivos e 538 testes aprovados, zero falhas;
- Playwright completo com Edge Functions locais: 199 aprovados, 223 `skipped` pelas condições declaradas dos projetos, zero falhas;
- build de produção: PASS como etapa da suíte Playwright;
- auditoria npm em severidade alta: zero vulnerabilidades;
- índice de stories regenerado: 176 histórias e auditoria de disposição PASS;
- `git diff --check` e validação focada de links Markdown: PASS.

## Estado remoto verificado

### Banco e Edge Functions

- migrations locais e remotas sincronizadas até `20261027112000`;
- `admin-resources`: `ACTIVE`, versão 109;
- `leads`: `ACTIVE`, versão 86;
- `enrollments`: `ACTIVE`, versão 88.

### Cloudflare Workers

- versão ativa publicada: `d76f8304-286f-4ff1-bc68-b17d02d82ecb`;
- versão anterior identificada para rollback: `22023b9b-e845-4b98-af45-a36f64478005`;
- o token existente recebeu a permissão `Workers KV Storage: Edit`, preservando o mesmo segredo no GitHub;
- a home respondeu três vezes com HTTP 200, `x-opennext-cache: HIT` e `cache-control` compatível com ISR/revalidação.

### Secrets

A presença foi verificada apenas por nome; nenhum valor foi impresso ou copiado.

- GitHub environment `production`: `AUTH_SESSION_SECRET`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, `EXTRA_ALLOWED_ORIGINS`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, `SUPABASE_PROJECT_REF`, `SUPABASE_SERVICE_ROLE_KEY`;
- Worker: `ASAAS_API_KEY`, `ASAAS_WEBHOOK_TOKEN`, `AUTH_SESSION_SECRET`, `EMAIL_UNSUBSCRIBE_SECRET`, `IMAP_EVENTS_WEBHOOK_SECRET`, `SES_EVENTS_WEBHOOK_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`;
- Supabase: secrets internos da plataforma e `AUTH_SESSION_SECRET`, `EDGE_SERVICE_ROLE_KEY`, `EXTRA_ALLOWED_ORIGINS`, `PUBLIC_APP_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`.

## Smoke pós-publicação

| Superfície | Resultado | O que prova |
| --- | ---: | --- |
| `https://www.rhcursos.com.br/` | 200 | site publicado e acessível |
| `https://rhcursos.com.br/` | 308 para `www` | canonicalização ativa |
| `POST /api/functions/leads` com corpo vazio | 400 | proxy/Edge Function acessível e validação fail-closed |
| `POST /api/enrollments` com corpo vazio | 400 | endpoint acessível e validação fail-closed |
| `POST /api/payments/asaas/checkout` com corpo vazio | 400 | endpoint de pagamento acessível sem criar cobrança |
| `POST /api/webhooks/asaas` sem token | 401 | autenticação do webhook fail-closed |

Os caminhos antigos `/api/leads` e `/api/checkout` retornam 404 por não serem as rotas canônicas atuais; isso não foi classificado como regressão.

## Percentuais separados

| Dimensão | Percentual | Denominador e limite |
| --- | ---: | --- |
| Código/checklist automatizado | **100%** | todos os gates obrigatórios do SHA publicado passaram |
| Histórias concluídas/aprovadas | **85,8%** | 151 de 176 histórias estão `Done` ou `Approved` (149 `Done` e 2 `Approved`) |
| Disposição formal das histórias | **100%** | 176 de 176 possuem estado final local; 25 permanecem formalmente diferidas (4) ou com review gate diferido (21) |
| Candidato local do SHA publicado | **100%** | snapshot no instante anterior a este registro pós-release: working tree limpo e Git tree idêntico ao `origin/main` então publicado; commits posteriores são auditados separadamente |
| Prontidão técnica de produção | **100%** | 8 de 8 gates técnicos desta release passaram |
| Homologação comercial real | **0%** | 0 de 2 provas externas: cobrança real e envio real não autorizados com parâmetros completos |

Não existe um percentual único honesto que transforme as duas últimas linhas ou os gates humanos diferidos em conclusão. O site está tecnicamente publicado; o projeto não deve ser chamado de 100% homologado de ponta a ponta enquanto essas provas e decisões permanecerem abertas.

A decomposição dos 25 itens ainda abertos, com decisões necessárias e opções recomendadas, está em [`project-completion-gap-audit-2026-10-27.md`](project-completion-gap-audit-2026-10-27.md).

## G4, G5 e limites

- **G4:** autorizado e executado para o commit publicado acima.
- **G5 técnico imediato:** PASS para deploy, migrations, secrets por nome, rotas públicas e respostas negativas seguras.
- **G5 comercial/humano:** aberto para cobrança real parametrizada, envio real parametrizado, janela de observação e sign-off humano das histórias com review gate diferido.
- Um HTTP 400/401 prova validação e proteção do endpoint, não prova comunicação bem-sucedida com Asaas, recebimento de pagamento, entrega de e-mail/Telegram ou leitura pelo destinatário.
- Os checks AWS provam templates, build, testes e load smoke; não provam entrega real de mensagem.
- O cache observado prova reutilização na região/instante consultado; não prova billing, cota compartilhada nem comportamento global em todas as regiões.

## Rollback

Em regressão de frontend, promover a versão anterior identificada `22023b9b-e845-4b98-af45-a36f64478005` pelo fluxo oficial e repetir os smokes. Não reverter banco, inscrições, leads, conteúdo ou pagamentos como parte de rollback visual. Migrations exigem plano forward-fix próprio.
