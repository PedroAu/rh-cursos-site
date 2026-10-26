# QA — Protótipo do admin RH Cursos

Data: 08/10/2026. Ambiente: http://127.0.0.1:4318/admin.html. Revisão independente com ECC browser-qa, Playwright/Chromium headless e axe-core. Dados fictícios, conforme aviso permanente na interface.

**Resultado: aprovado para avaliação local do protótipo.** 31 verificações de comportamento aprovadas, 33 combinações de módulo/largura sem overflow horizontal da página, zero erros JavaScript, zero falhas de rede e zero violações axe nos 14 contextos auditados após ajustes. Não é um parecer de lançamento em produção.

## Escopo e resultados

Os 11 módulos foram abertos em 375, 768 e 1440 px: Visão geral, Cursos, Turmas, Alunos, Leads, Pré-inscrições e matrículas, Instrutores, Processo da RH, Blog, Páginas e Configurações. Tabelas e funil podem rolar dentro de suas regiões; essa rolagem não aumenta a largura da página.

Jornadas verificadas:

- Dashboard: filtros Site/In company; prioridade de novos leads; prioridade de pagamentos usa `Pagamento = A conferir`, mantendo o filtro de matrícula independente.
- Cursos: busca eSocial, status Publicado, ausência de resultados, limpeza, seleção individual, exportação CSV com exatamente uma fixture selecionada, edição local e três novos cursos. A adição de registros permitiu testar paginação 1–8 e 9–9 de nove, com retorno à página anterior.
- Editor: título obrigatório bloqueia salvamento; Escape fecha e restaura foco no acionador; editor cabe em 375 px; alteração de curso é revertida ao recarregar a página.
- Turmas: nova edição com capacidade zero apresenta “Não definida”.
- Leads: tabela e funil, abertura, anotação refletida no histórico, alteração de status reduz novos leads no dashboard.
- Matrículas: confirmar uma matrícula mantém o pagamento “A conferir”. A prioridade continua contando 16 pagamentos pendentes de conferência no cenário de exemplo.
- Blog: título, texto e status Publicado são alterados localmente, sem requisição de publicação.
- Processo: oito etapas selecionáveis com texto informativo; interface explicita que selecionar não registra conclusão nem libera oferta.
- Configurações: nome/e-mail salvos são preservados ao navegar e retornar durante a sessão.
- Busca global: Ctrl+K, resultados de curso/lead, abertura de editor e salvamento sem reabrir o modal automaticamente.
- Mobile: menu abre, navega e fecha com Escape; foco retorna ao acionador; Tab/Shift+Tab circulam entre as ações do menu; funil possui scroll interno.
- Skip link: transfere foco ao conteúdo mantendo a rota.
- Site público: home 375 px sem overflow e link “Explorar admin” visível, navegando à Visão geral.

## Acessibilidade e correções revalidadas

Axe-core foi executado com regras WCAG A/AA nos 11 módulos desktop, editor de curso desktop, menu mobile aberto e funil mobile. Rodada final: zero violações reportadas.

A revisão inicial encontrou vazamento horizontal do texto acessível da coluna Ações e contraste insuficiente da cor secundária em fundos claros. A implementação posicionou a região de tabela e escureceu a cor secundária; a rodada final eliminou os dois achados. A prioridade de pagamento e o fechamento do editor vindo da busca também foram corrigidos e aprovados.

A automação não comprova conformidade WCAG completa. Foram exercitados teclado, foco de menu/modal e skip link; não foi realizada uma sessão completa com leitor de tela.

## Dados e rede

As solicitações registradas nesta rodada foram apenas sete GETs dos arquivos locais: HTML, CSS, JavaScript, logotipo e três fontes. Nenhuma chamada de backend foi observada. Salvar curso, blog e configurações não gerou tráfego de rede. O CSV contém fixtures; nenhuma inscrição, publicação, mensagem ou pagamento real foi efetuado.

## Capturas e limites

- `admin-preview.png`: Visão geral desktop, 1440 × 1000.
- `admin-mobile.png`: Visão geral mobile completa.
- `admin-courses.png`: Cursos desktop.
- `admin-leads.png`: Leads desktop.
- `admin-qa-results.json`: resultados individuais, rede, responsividade e axe.

Dashboard desktop e mobile foram inspecionados visualmente. Não há baseline histórico para afirmar regressão visual. Core Web Vitals não foram medidos. Esta avaliação confirma as interações demonstrativas testadas, sem validar autenticação, permissões, integração real ou desempenho de produção.
