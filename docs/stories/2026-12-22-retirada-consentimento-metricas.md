# Retirada do consentimento de métricas vale na hora

**Status:** In Review

## História

Como visitante, quero que a recusa de métricas pare o Google Analytics imediatamente, para que a minha escolha valha sem recarregar a página.

## Origem

Apontamento de LGPD na revisão independente do PR 73: ao mudar de "Aceitar métricas" para "Recusar", o `<GoogleAnalytics>` era desmontado, mas o `gtag.js` já carregado continuava ativo até a recarga.

## Critérios de aceite

1. Ao recusar, `window['ga-disable-<ID>']` passa a `true` no mesmo clique ([opt-out do Google](https://developers.google.com/tag-platform/security/guides/privacy)).
2. Ao aceitar de novo, passa a `false` e o envio volta sem recarregar.
3. A escolha salva é aplicada no carregamento.
4. O aviso reaberto (por `ANALYTICS_PREFERENCES_EVENT` ou pelo botão flutuante) recebe o foco, e o foco volta ao controle de origem depois da escolha. Se ele sumiu ou está oculto, vai para o botão flutuante.
5. Na primeira visita o aviso não toma o foco.
6. A recusa alcança outras abas abertas e páginas restauradas do cache de navegação.
7. Uma recusa que não pode ser salva não deixa o aceite anterior valer na próxima carga.
8. Ao recusar, os cookies `_ga` e `_ga_<ID>` são apagados; uma recusa anterior é aplicada na carga seguinte.

## Tarefas

- [x] Aplicar a escolha à tag já carregada.
- [x] Mover e devolver o foco no aviso reaberto pela página.
- [x] Cobrir aceitar, recusar e aceitar de novo em teste.
- [x] Apagar os cookies do GA na recusa e cuidar do foco no botão flutuante.
- [x] Conferir os destinos da tag real.
- [ ] Publicar após aprovação do usuário.

## File List

- `src/components/analytics-consent.tsx`
- `src/lib/analytics.ts` (`openAnalyticsPreferences`: o botão assume o foco antes do evento; o Safari não foca botões no clique)
- `app/lp/raio-x-do-esocial/raio-x-page.tsx`
- `app/consultoria/compliance-esocial/diagnostico/site-frame.tsx` (mesmo botão, criado depois desta story)
- `src/__tests__/components/analytics-consent.test.tsx`
- `tests/raio-x-landing.spec.ts`

## Resultados

Em 22/12/2026: lint e typecheck passaram; testes unitários, 1.428 de 1.428; E2E da LP, 7 de 7, com um ID de GA fictício no build.

**Tag real** (`G-5C3ZWWSTLD`), em Chromium, num domínio local, com todos os envios abortados e sem resolução de DNS fora do script do Google: a tag carregou apenas o `gtag.js` do próprio ID, sem outro destino vinculado. Após o aceite houve tentativas para `analytics.google.com`, `www.google.com`, `stats.g.doubleclick.net` e `www.google.com.br/ads/ga-audiences`; após a recusa, inclusive recarregando, nenhuma, e os cookies `_ga` e `_ga_5C3ZWWSTLD` sumiram.

**WebKit**, perfis de iPhone e desktop: o foco vai ao aviso e volta ao botão de origem; na primeira visita não se move. Foi usado o WebKit já instalado, de versão diferente da esperada pelo Playwright do projeto.

Não verificado: Safari/iOS em aparelho.

Em 29/12/2026, depois de juntar a `main`: lint e typecheck passaram; testes unitários, 1.540 de 1.540; E2E da LP, 11 de 11. Com a tag real e os envios abortados, na home, na LP e em `/consultoria/compliance-esocial/empresas/`: nada antes do aceite, nada após a recusa na mesma aba nem após recarregar, cookies apagados e envio retomado ao aceitar de novo. O foco voltou à origem em Chromium e WebKit.

**Limite conhecido:** se outra aba foi aberta poucos segundos antes da recusa, a visualização registrada nela enquanto o aceite valia ainda pode ser enviada (observado cerca de 2 s depois). Com a outra aba aberta há 12 s, nada foi enviado.

## Observações

- Após o aceite há tentativas de envio para `doubleclick.net` e `ga-audiences` (publicidade), e o aviso fala apenas em métricas agregadas. O Google Signals está desligado na propriedade (conferido no painel em 22/12/2026), então ele não é a causa. Em teste local, negar `ad_storage`, `ad_user_data` e `ad_personalization` pelo Consent Mode interrompeu esses envios. A recusa também os interrompe.
- Não verificado: se, ao aceitar de novo sem recarregar, o `gtag.js` reaproveita o identificador anterior que mantém em memória.

## Revisão

Revisão independente do diff em 22/12/2026: aprovada. Os dois apontamentos médios (outras abas e cache de navegação; recusa que não salva) viraram os critérios 6 e 7.
