# LP Raio-X — contraste e legibilidade

**Status:** In Review  
**Responsáveis:** @po/@sm (story), @dev (implementação), @qa (validação)

## História

Como visitante da LP Raio-X do eSocial, quero ler textos e usar as ações com clareza no celular e no computador, inclusive nas áreas de fundo azul, para compreender o serviço e decidir se desejo entrar em contato.

## Escopo e origem

Pedido e proposta de legibilidade aprovados pelo usuário: corrigir contraste, aumentar tipografia e preparar prévia para revisão. A execução se limita à LP `/lp/raio-x-do-esocial`. Preservar copy, estrutura, links e a correção já implementada da marca e do WhatsApp. Prévia é local; publicação depende de aprovação posterior.

## Critérios de aceite

1. Títulos e demais textos escuros sobre fundos azuis tornam-se brancos ou são corrigidos conforme o pedido; destaques coloridos só permanecem se legíveis. Verificar especialmente a seção “A causa raramente começa no eSocial”, os cartões Cadastro/Folha/eSocial e o título final.
2. Textos principais e respostas usam 16–18 px como referência; botões, navegação e perguntas frequentes pelo menos 16 px; textos secundários e legendas informativas 14–16 px. Exceções menores apenas para elementos puramente decorativos, sem informação necessária.
3. Medir contraste dos textos alterados considerando seus fundos efetivos, visando WCAG 2.2 AA: 4,5:1 para texto normal e 3:1 para texto grande conforme definição WCAG; não declarar conformidade integral sem auditoria integral.
4. Ajustar espaços e quebras em celular e computador; em 320 px e 390 px e em desktop, conteúdo e ações permanecem legíveis, sem cortes ou rolagem horizontal; verificar também zoom e navegação por teclado.
5. Preservar o conteúdo, os destinos dos CTAs e a implementação existente da logo e do atalho WhatsApp, inclusive tratamento do aviso de privacidade. Sem alterações globais não justificadas.
6. Disponibilizar prévia local para revisão do usuário; documentar verificações e quaisquer limitações. Não fazer push, deploy ou publicação nesta etapa.

## Tarefas

- [x] @dev corrige cores e hierarquia tipográfica no escopo da LP.
- [x] @dev adapta layout aos novos tamanhos e mantém a identidade e as interações existentes.
- [ ] @qa verifica contraste, responsividade, zoom, teclado, logo e CTAs; registra resultados reais.
- [x] Executar testes e verificações proporcionais, atualizando a lista de arquivos.
- [ ] Apresentar prévia local para revisão e aguardar decisão do usuário.

## Riscos e reversão

Regras globais podem sobrescrever cores da LP; confirmar estilos renderizados. Aumento da fonte pode gerar cortes em elementos posicionados; rever cada breakpoint. Reverter pelas alterações exclusivas desta story, preservando a correção anterior de logo e WhatsApp.

## Dev Agent Record

### File List

- `docs/stories/2026-12-16-lp-raio-x-legibilidade.md` (story criada)
- `app/lp/raio-x-do-esocial/raio-x.css` (cor, escala tipográfica e responsividade)
- `app/lp/raio-x-do-esocial/raio-x-page.tsx` (oculta temporariamente o atalho quando a seção de dúvidas está visível em telas estreitas)

### Testes e resultados

Lint passou; teste unitário focado da LP: 2/2 passou. Os achados de contraste e de sobreposição da revisão independente foram corrigidos e retestados conforme registro de QA abaixo.

## QA Results

Revisão independente em 16/12: Axe com regras WCAG 2 A/AA e 2.1 A/AA não detectou violações em 320, 390 e 1440 px; isso não equivale a auditoria integral. Não houve overflow horizontal nessas larguras. As distâncias entre legenda e rodapé do exame e entre rodapé e carimbo foram respectivamente 20 px em 320/390 e aproximadamente 14 px em desktop. Os testes Playwright da LP passaram 2/2; um teste de consentimento foi pulado porque o ambiente não configurou GA.

Em viewport de 640 px, aproximação do reflow de desktop 1280 px com zoom 200%, a largura do documento foi 640 px, sem overflow horizontal, com título e menu visíveis. Isso não é teste de zoom real do navegador: uma simulação separada por CSS zoom 2 acusou overflow, cuja interpretação fica limitada por não reproduzir o zoom nativo. Não representa publicação.

Revisão complementar do orquestrador: zoom nativo de 200% no Chrome, viewport e largura de conteúdo de 960 px, sem overflow; FAQ abriu sem sobreposição e o atalho ficou oculto enquanto a seção estava visível. O zoom foi restaurado a 100%.
