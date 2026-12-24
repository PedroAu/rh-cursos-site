# Story: Checkout do DP do Zero sem corte no celular

## Status

Implementada localmente.

## Story

**Como** visitante comprando pelo celular,
**quero** ver o checkout inteiro na largura da tela,
**para** preencher os dados e ir para o pagamento sem arrastar para o lado.

## Critérios de aceite

- [x] Sem rolagem horizontal nem cartões cortados em 320px e 375px.
- [x] O rótulo do botão de pagamento quebra linha quando não cabe.
- [x] O layout no desktop não muda.

## File List

- `src/features/public/landing-pages/departamento-pessoal-do-zero/department-personnel-zero-checkout.tsx`
- `tests/dp-zero-landing.spec.ts`
