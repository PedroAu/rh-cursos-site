# Story: Verificação Turnstile no checkout pago e na pré-inscrição

## Status

Implementada localmente. A ativação em produção depende das chaves (ver `docs/DEPLOYMENT.md`, seção Turnstile).

## Story

**Como** responsável pelo site,
**quero** que o checkout pago e a pré-inscrição confirmem que há uma pessoa no envio,
**para** reduzir envios automatizados sem criar atrito para o visitante.

## Critérios de aceite

- [x] Sem as chaves cadastradas, os dois formulários funcionam como antes.
- [x] Com o segredo cadastrado, envio sem token válido é recusado nas três entradas: checkout, `/api/enrollments` e a Edge Function `enrollments`.
- [x] Se o `siteverify` não responder, o envio passa e os limites de tentativas continuam valendo.
- [x] O token vai em cabeçalho, para que a ordem de publicação não quebre envios.
- [x] Se o widget falhar ao carregar, o formulário não trava: o servidor decide, conforme o segredo esteja ou não cadastrado.
- [x] Cada recusa fica no log com o motivo, sem dados pessoais.
- [x] O widget tem rótulo acessível e permite tentar de novo após erro.
- [x] A CSP permite apenas o necessário para `challenges.cloudflare.com`.

## Fora do escopo

Formulários de lead (contato, orçamento e newsletter).

## File List

- `supabase/functions/_shared/turnstile.ts`
- `supabase/functions/_shared/cors.ts`
- `supabase/functions/enrollments/index.ts`
- `app/api/payments/asaas/checkout/route.ts`
- `app/api/enrollments/route.ts`
- `app/api/functions/[name]/route.ts`
- `src/components/common/turnstile-widget.tsx`
- `src/features/public/landing-pages/departamento-pessoal-do-zero/department-personnel-zero-checkout.tsx`
- `src/views/public/CourseCheckout.tsx`
- `src/lib/app-store.tsx`
- `src/lib/contexts/student-context.tsx`
- `src/lib/supabase/functions-client.ts`
- `src/lib/security-headers.ts`
- `.github/workflows/deploy-frontend.yml`
- `.env.example`
- `docs/DEPLOYMENT.md`
- `docs/api/openapi.yaml`
- Testes em `src/__tests__/`
