# Reconciliação local da linha do tempo de e-mails

## Status

Done no escopo local; operação externa permanece formalmente diferida

## Resultado

A linha do tempo administrativa, o event store append-only, as ingestões normalizadas de SES/IMAP, o descadastro e a interrupção terminal de sequências estão presentes no candidato derivado de `origin/main`.

## Evidência atual

- A suíte completa de banco passou em 26/10/2026: 30 arquivos e 538 asserções pgTAP, incluindo o contrato da linha do tempo.
- `npm run verify:imap-collector` passou no mesmo candidato com typecheck, cinco arquivos/16 testes, bundle ESM e smoke de carregamento.
- O CI versionado executa o verificador do coletor IMAP.
- Os gates gerais de lint, typecheck, unitários, navegador e builds do candidato estão registrados nos commits de reconciliação anteriores; o manifesto final deve apontar o SHA que reúne essas evidências.

## Gates externos formalmente diferidos

- push, PR, merge e CI remoto;
- configuração ou rotação de segredos;
- migration remota, deploy de Worker ou de stack AWS;
- ativação, alteração ou validação real de schedule, webhook, caixa IMAP ou envio comercial.

Esses gates não são defeitos de implementação local e exigem autorização e evidência próprias. O histórico da story registra operações produtivas antigas, mas elas não foram revalidadas nem repetidas nesta reconciliação.

## Rollback

O código local pode ser revertido pelo commit de reconciliação. Em uma implantação futura, o runbook `docs/operations/email-interaction-timeline.md` deve ser seguido com kill switch do schedule e rollback coordenado da aplicação e infraestrutura; nenhum rollback remoto foi executado agora.
