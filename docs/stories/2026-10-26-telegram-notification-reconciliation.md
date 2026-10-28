# Reconciliação dos avisos de formulários no Telegram

Status: Done no código e Edge Functions publicadas em 27/10/2026. Validação real do chat não executada sem destinatário/conteúdo explícitos.

## Critérios concluídos

- [x] Notificar após o insert confirmado de um lead.
- [x] Notificar após a RPC e o recibo confirmado de uma inscrição.
- [x] Escapar HTML controlado pelo usuário e limitar campos e mensagem.
- [x] Omitir CPF, token e chat ID da mensagem e dos logs.
- [x] Tratar ausência de configuração, resposta não-2xx, timeout e erro de rede sem reverter a gravação já concluída.
- [x] Normalizar telefone e oferecer link de WhatsApp somente quando válido.
- [x] Cobrir helper, lead e inscrição por testes isolados sem rede nem segredos reais.

## Evidência local

- `src/__tests__/lib/telegram-notification.test.ts`: formatação, escape, limites, configuração, sucesso e falhas.
- `src/__tests__/supabase/public-edge-security.test.ts`: notificação posterior à persistência; CPF ausente no payload da inscrição.
- Teste focal: 2 arquivos, 44 testes, PASS.

## Limites operacionais

O código lê `TELEGRAM_BOT_TOKEN` e `TELEGRAM_CHAT_ID` somente no runtime da Edge Function. A reconciliação original não leu nem alterou esses valores e não enviou mensagem. Na release posterior, a presença dos nomes foi conferida sem revelar valores e as funções foram implantadas: `leads` versão 86 e `enrollments` versão 88, ambas `ACTIVE`.

Nenhuma mensagem real foi enviada. Deploy, secret configurado e testes não provam entrega, recebimento ou leitura no chat. Evidência consolidada: [`docs/qa/release-production-2026-10-27.md`](../qa/release-production-2026-10-27.md).
