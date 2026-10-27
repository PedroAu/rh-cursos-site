# Revisão do protótipo RH Cursos

Data: 08/10/2026. Ambiente: http://127.0.0.1:4318. Ferramentas: ECC browser-qa, Playwright/Chromium headless e axe-core instalado no projeto. Escopo: prévia local de design; formulários de demonstração.

## Resultado

**SHIP para avaliação do protótipo local.** Foram aprovadas 63 verificações: 21 verificações de interação/comportamento e 42 destinos de navegação. Não foram encontrados erros JavaScript, respostas HTTP 4xx/5xx nem falhas de requisição. Os dois formulários válidos exibiram confirmação sem gerar requisição de rede.

Este resultado não valida publicação em produção, integração de inscrições, conteúdo técnico dos cursos nem envio comercial. O protótipo não implementa esses serviços.

## Responsividade e apresentação

- 11 páginas verificadas em 375, 768 e 1440 px: início, catálogo, detalhe de Auditoria da Folha, agenda, in company, consultoria, institucional, lista de conteúdos, conteúdo eSocial, contato e identidade.
- Nenhum overflow horizontal nas 33 combinações de página e largura, conforme comparação entre scrollWidth e clientWidth.
- Home, catálogo e detalhe foram capturados nas três larguras. Home desktop e detalhe mobile também foram inspecionados visualmente, sem corte de conteúdo ou sobreposição observável nas capturas.
- Sem baseline anterior: regressão visual comparativa **INCONCLUSIVE**. As capturas servem como evidência desta proposta e referência para revisões futuras.
- Core Web Vitals **não medidos** nesta rodada. Não se infere desempenho de produção a partir da execução local.

## Interações aprovadas

1. Busca “esocial” encontra a formação eSocial; “licitacoes” encontra curso mesmo sem acento.
2. Limpeza de filtros restaura os seis cursos.
3. Filtro Folha de pagamento encontra duas formações.
4. Busca sem resultado mostra estado vazio; sua ação restaura catálogo.
5. Chip eSocial sincroniza os resultados e o seletor de área.
6. Programa do curso e acordeões abrem; FAQ abre e recolhe.
7. Tabs respondem a setas, Home e End, atualizando foco e aria-selected.
8. Retorno ao catálogo funciona.
9. Consulta de curso preenche o tema do contato.
10. Jornada “Levar para minha equipe” preserva o tema após “Planeje seu treinamento”.
11. Campos obrigatórios e e-mail inválido bloqueiam confirmação.
12. Consulta válida exibe sucesso sem tráfego de rede.
13. In company exige organização e tamanho da equipe; pedido válido simula sucesso sem rede.
14. Menu mobile abre, navega, recolhe e redefine seu nome acessível para “Abrir menu”.
15. “Pular para o conteúdo” transfere foco ao main e preserva rota/busca.
16. Todos os 42 destinos descobertos/selecionados nesta rodada renderizam conteúdo. Os seis detalhes de curso foram incluídos, junto das três páginas editoriais e das variantes de contato/in company com tema.

## Acessibilidade

Axe-core foi executado com regras WCAG A/AA em nove contextos: seis páginas desktop (início, catálogo, detalhe, in company, contato, identidade) e três mobile (início, catálogo, contato). **Zero violações reportadas na rodada final.**

O link “Início” do breadcrumb inicialmente era distinguido apenas pela cor. O especialista de implementação adicionou sublinhado e a revalidação eliminou o achado `link-in-text-block`. Também foram corrigidas a preservação do tema da jornada in company e a navegação do skip link; todas passaram na rodada final.

A automação não comprova conformidade WCAG completa. Houve verificação de teclado em tabs, acordeões, skip link e menu; não foi feita uma sessão completa com leitor de tela nem uma análise manual de toda a ordem de foco.

## Evidências

- `qa-results.json`: verificações individuais, rotas, rede, overflow e resultados axe.
- `home-preview.png`: captura desktop acima da dobra, 1440 × 1000.
- `home-desktop.png`, `home-tablet.png`, `home-mobile.png`: home completa.
- `catalog-desktop.png`, `catalog-tablet.png`, `catalog-mobile.png`: catálogo completo.
- `course-desktop.png`, `course-tablet.png`, `course-mobile.png`: detalhe completo.
