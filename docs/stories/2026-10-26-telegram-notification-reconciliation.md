# Reconciliação dos avisos de formulários no Telegram

Status: Done no código local. Publicação das Edge Functions e validação real do chat não foram executadas nesta reconciliação.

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

O código lê `TELEGRAM_BOT_TOKEN` e `TELEGRAM_CHAT_ID` somente no runtime da Edge Function. Este commit não lê nem altera esses valores, não envia mensagem e não implanta funções. A story histórica de 2026-09-28 contém alegações de deploy de versões antigas e permanece apenas no checkout preservado; ela não é usada como prova do estado atual.
