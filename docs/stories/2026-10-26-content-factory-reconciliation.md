# Reconciliação local da fábrica de conteúdo

## Status

Done no escopo local; revisão editorial e publicação permanecem gates humanos/externos

## Resultado

O candidato de release contém 14 pautas editoriais em estado `Rascunho`: 12 pautas iniciais aprofundadas e duas pautas da primeira rodada semanal. Nenhuma pauta foi publicada.

## Evidência local

- A migration `20260921100000_add_weekly_content_factory_drafts.sql` acrescenta duas pautas de forma idempotente por `slug` e não sobrescreve conteúdo existente.
- A migration mantém `status = 'Rascunho'` e só vincula o curso quando o registro correspondente existe no catálogo local.
- `npm run test:db` passou em 26/10/2026 com 30 arquivos, 538 asserções pgTAP e três cenários concorrentes.
- O contrato `content-factory-blog.test.sql` confirma 14 rascunhos: cinco de eSocial, quatro de Folha de Pagamento e cinco de Departamento Pessoal.
- A política pública continua expondo somente posts com status `Publicado`.

## Limites e decisões humanas

- Nenhuma migration foi aplicada em ambiente remoto nesta reconciliação.
- Nenhuma automação agendada foi criada, ativada ou modificada. O README contém somente a instrução durável para futuras rodadas.
- Fontes, vigência normativa, orientação técnica, SEO, CTA e vínculo com curso precisam de revisão humana antes de qualquer publicação.
- A validação local prova integridade estrutural e isolamento dos rascunhos; não prova publicação, indexação, tráfego, conversão ou comportamento de produção.

## Rollback

O rollback do candidato é feito revertendo o commit desta reconciliação. Como nenhuma alteração remota foi executada, não há rollback remoto a realizar.
