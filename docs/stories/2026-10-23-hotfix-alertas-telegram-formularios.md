# Hotfix: restaurar alertas Telegram dos formulários públicos

## Status

Ready for Review

## Incidente

Em 2026-10-23, uma submissão real foi persistida sem que o responsável recebesse o aviso no Telegram. A inspeção das Edge Functions ativas (`leads` v79 e `enrollments` v81) mostrou que os bundles implantados eram idênticos a `origin/main` e não continham o cliente nem as chamadas do Telegram. Os secrets `TELEGRAM_BOT_TOKEN` e `TELEGRAM_CHAT_ID` permaneciam configurados.

## Causa raiz

A integração havia sido implementada e implantada manualmente em versões anteriores, mas seus arquivos ficaram fora do histórico Git. Uma implantação posterior, originada do `main`, substituiu as funções e removeu silenciosamente a notificação.

## Critérios de aceitação

1. `leads` envia um alerta após a persistência bem-sucedida.
2. `enrollments` envia um alerta após a persistência e a validação do recibo.
3. Falha do Telegram não desfaz a submissão já gravada e gera log sanitizado.
4. CPF, token e chat ID nunca aparecem em mensagem, resposta ou log.
5. Conteúdo do usuário é escapado e o payload respeita o limite da Bot API.
6. A implementação fica versionada para sobreviver às próximas implantações do pipeline.

## Validação

- Teste unitário focal cobre escape, tamanho, WhatsApp, configuração ausente, sucesso, erro de API e timeout.
- Lint e typecheck devem passar antes do deploy.
- O deploy deve partir desta base atual de `origin/main`, preservando as versões mais recentes das funções.
- O recebimento real precisa ser confirmado por um alerta de teste identificado ou pela próxima submissão real; testes locais não comprovam entrega no chat.

## Arquivos

- `supabase/functions/_shared/telegram.ts`
- `supabase/functions/leads/index.ts`
- `supabase/functions/enrollments/index.ts`
- `src/__tests__/lib/telegram-notification.test.ts`
- `src/__tests__/supabase/edge-telegram-notification.test.ts`
- `docs/stories/2026-10-23-hotfix-alertas-telegram-formularios.md`
