# LP Raio-X — correções do QA em produção

**Status:** In Review

## História

Como responsável pela LP Raio-X do eSocial, quero medir os contatos gerados e corrigir os pontos encontrados no QA de 21/12/2026, para avaliar o resultado da campanha e oferecer uma página legível e acessível.

## Origem

QA da página publicada em 21/12/2026; o usuário pediu a correção de todos os pontos. Preservar copy, estrutura e destino dos links. Publicação depende de aprovação posterior.

## Critérios de aceite

1. Cada link de WhatsApp envia `canal_contato` com `channel`, `origin` e `placement`, sem dados pessoais e respeitando o consentimento de métricas.
2. Open Graph e Twitter declaram uma imagem 1200×630 existente.
3. A faixa de público mantém margem lateral em todas as larguras.
4. O indicador de foco tem contraste mínimo de 3:1 em fundos claros e escuros.
5. Em telas de até 760 px, a descrição do topo não tem quebra forçada.
6. A legenda do exame não cobre o desenho da folha.
7. Esc fecha o menu móvel e devolve o foco ao botão.
8. Nenhum texto da LP é menor que 12 px.
9. Em telas de até 760 px, o controle “Preferências de métricas” desta LP fica no rodapé e reabre o aviso.
10. Em telas de até 760 px, o atalho flutuante de WhatsApp some enquanto houver outro botão de WhatsApp na tela.
11. Em telas de até 760 px, os respiros verticais entre seções são menores.

## Tarefas

- [x] Implementar as correções.
- [x] Atualizar testes unitários e E2E.
- [x] Executar as verificações e registrar os resultados.
- [x] Ajustes do celular pedidos em 22/12/2026 (critérios 9 a 11).
- [ ] Publicar após aprovação do usuário.

## File List

- `app/lp/raio-x-do-esocial/page.tsx`
- `app/lp/raio-x-do-esocial/raio-x-page.tsx`
- `app/lp/raio-x-do-esocial/raio-x.css`
- `src/components/analytics-consent.tsx`
- `src/lib/analytics.ts`
- `public/images/raio-x-do-esocial/og.jpg`
- `src/__tests__/features/public/raio-x-landing-page.test.tsx`
- `tests/raio-x-landing.spec.ts`

## Resultados

Em 21/12/2026: lint, typecheck, design system e orçamento de CSS (26,0 de 30 KB gzip) passaram; testes unitários, 1.409 de 1.409; E2E da LP, 6 de 6, com um ID de GA fictício no build. No navegador local, os 7 links geraram `canal_contato` no `dataLayer`, a imagem respondeu 200, o menor texto mediu 12 px e não houve rolagem horizontal em 320, 375, 768, 1010 e 1440 px.

Não verificado: recebimento dos eventos no GA real e prévia do link no WhatsApp, que dependem da publicação.

Em 22/12/2026, após os critérios 9 a 11: lint, typecheck e orçamento de CSS (26,1 de 30 KB gzip) passaram; testes unitários, 1.410 de 1.410; E2E da LP, 7 de 7. A altura da página em 375 px caiu de 10.013 para 9.755 px. Entre os botões, o atalho flutuante continua sobre a borda direita do conteúdo.

## Revisão

Revisão independente do diff em 21/12/2026: aprovada, sem defeitos no código; a sugestão de cobrir foco, texto mínimo e quebra móvel em teste foi atendida.

Revisão independente dos ajustes do celular em 22/12/2026: aprovada. Ficam como melhorias: levar o foco ao aviso reaberto pelo rodapé e, fora deste escopo, desativar o GA na hora quando o consentimento é retirado.

Publicação aprovada pelo usuário em 22/12/2026.
