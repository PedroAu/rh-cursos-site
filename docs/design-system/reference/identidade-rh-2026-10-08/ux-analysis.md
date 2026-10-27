# UX e arquitetura de informação — protótipo RH Cursos

Data: 08/10/2026. Análise somente de arquivos locais do projeto. Skill aplicada: ECC `frontend-design-direction`.

## Direção

**Propósito:** ajudar profissionais a encontrar uma capacitação e gestores a desenhar um treinamento para a equipe. **Público:** RH, departamento pessoal, folha, compras e gestão de órgãos públicos e empresas. **Tom:** institucional, técnico, claro e acolhedor. **Detalhe memorável:** transportar o sistema gráfico dos impressos para faixas, recortes e marcadores de seção, sem transformar cada informação em um cartão decorativo. As cores e formas exatas dependem da auditoria dos impressos realizada pelo especialista de identidade.

A primeira tela deve mostrar o que a RH Cursos oferece e o caminho para encontrar cursos. Conteúdo técnico, nomes reais e resultados de busca devem ocupar mais espaço que promessas genéricas. Projetar os títulos longos para quebra natural. Ações e filtros precisam funcionar em desktop, mobile e por teclado.

## Evidências da experiência atual

| Fonte | Comportamento/conteúdo atual | Implicação para o protótipo |
|---|---|---|
| `app/page.tsx` e `src/views/public/Home.tsx` | Home apresenta cursos presenciais e online, in company e consultoria; desde 2007; atuação com setor público e privado. CTAs principais: agenda e proposta in company. | Manter as duas jornadas visíveis no primeiro viewport. |
| `src/features/public-shell/components/public-header.tsx` | Desktop mostra Cursos, Consultoria, Agenda, In Company, Quem Somos, Blog; ações Entrar e Fale com especialista. | Simplificar a apresentação sem apagar os serviços existentes. |
| `src/features/public-shell/config/public-navigation.ts` | Configuração inclui ainda Home e Contato. | Logo leva ao início. Sobre e Contato podem aparecer em navegação institucional/rodapé. |
| `src/views/public/Courses.tsx` | Catálogo busca por palavras, filtra por categoria e mantém query na URL; inclui cursos sem turma aberta. | O catálogo representa os temas de formação, independentemente da agenda. |
| `src/views/public/Agenda.tsx` | Agenda busca curso/tema/instrutor, filtra modalidade, área e cidade; lista/calendário; ordenação por data/preço. | A agenda representa ofertas datadas. Separar semanticamente de catálogo. |
| `src/views/public/CourseDetail.tsx` | Benefícios, público, programa em acordeões, instrutor, FAQ; seleção de turma e CTA condicional. | Preservar conteúdo detalhado e estado sem turma. Na ausência de disponibilidade confirmada, usar consulta, sem abrir inscrição. |
| `src/views/public/InCompany.tsx` | Benefícios, etapas, temas e formulário com organização, equipe, interesse e objetivos. | Demonstrar proposta contextualizada, com formulário local no protótipo. |
| `supabase/sql/seed_agenda_2026_segundo_semestre.sql` | Declara origem em agenda DOCX do Dropbox e documentos de cursos; 14 cursos; não comprova publicação atual; capacidade não informada. | Fonte adequada para nomes e ementas de demonstração, inadequada para disponibilidade atual. |

## Navegação recomendada

Desktop: logo, **Cursos**, **Agenda**, **In company**, **A RH Cursos**, ação **Fale com um especialista**. Consultoria deve ser acessível pelo bloco de serviços e rodapé; no site definitivo avaliar manter no menu principal caso tenha demanda própria. Blog e área do aluno ficam em navegação auxiliar. Mobile: menu de texto com as mesmas rotas e ação principal, sem depender de ícones sem rótulo.

Se o protótipo só implementar quatro telas, links institucionais auxiliares devem apontar para seções existentes ou explicar o escopo, nunca parecer rotas funcionais que levam a uma página vazia.

## Homepage

1. Hero: posicionamento objetivo — formação em RH, DP, eSocial e gestão para organizações públicas e privadas —, dois CTAs e composição gráfica derivada dos impressos.
2. Busca por tema com acesso direto ao catálogo; sugestões: eSocial, Folha de pagamento, Licitações e contratos.
3. Cursos selecionados, com títulos reais e categoria. Mostrar “Consultar disponibilidade” sem data, preço ou vagas.
4. Áreas de conhecimento em lista/chips, com filtros aplicáveis ao catálogo.
5. Treinamento para equipes: benefício concreto, processo e acesso a In company.
6. Sobre a RH Cursos: nome institucional e referência ao início em 2007 presentes no projeto.
7. Contato/rodapé com navegação útil. Telefones e URLs estão em `src/lib/company.ts`, mas não foram verificados ao vivo.

Não repetir o logotipo gigante dentro de um painel à direita quando o header já o apresenta. Preferir uma composição de programa/curso com elementos de marca dos materiais impressos. Depoimentos anônimos e métricas existentes no código não têm validação documental nesta análise; omitir do protótipo ou sinalizar explicitamente como conteúdo pendente de validação.

## Catálogo pesquisável e filtrável

Topo compacto com título, resumo, busca visível e chips de categoria; contador de resultados atualizado. Grid de 3 colunas em desktop, 2 em tablet e 1 em mobile. Cada curso: área, título completo, resumo curto, ação “Conhecer o curso”. Carga horária pode ser usada se atribuída ao documento/seed, porém não é necessária para demonstrar o redesign.

Busca insensível a acentos e caixa. Combinar busca + categoria. Manter estado de busca quando retorna do detalhe. Mostrar filtro ativo e “Limpar filtros”. Estado vazio: “Nenhum curso encontrado”, ajustar busca/limpar filtros e acesso a treinamento sob medida. Evitar apresentar o estado “sem turma aberta” como indisponibilidade do próprio curso.

Filtros por modalidade/cidade só devem existir quando houver dados válidos; num protótipo sem turmas verificadas, filtros por área e texto são suficientes. Não inventar listas de cidades ou grades para preencher a interface.

## Detalhe de curso

Breadcrumb, área, título completo, resumo, CTAs **Consultar disponibilidade** e **Levar para minha equipe**. A informação central é: para quem, o que aprende e programa. Desktop: conteúdo principal + resumo lateral sóbrio; mobile: resumo e CTAs logo após o título, antes do conteúdo extenso. Programa com acordeões acessíveis. Usar ementa de Auditoria da Folha para demonstrar a interação.

Programa confirmado no seed para Auditoria da Folha:

- Jornada, férias e rescisão: jornada/ponto/intervalos/DSR; férias/licenças/13º; aviso prévio/estabilidades/rescisão.
- Estrutura e cálculos da folha: mensalista/horista/horas extras; adicionais; descontos/pensão/totalização.
- Encargos e obrigações: INSS; IRRF/FGTS/GFIP; DCTFWeb/DARF/relatórios.
- eSocial e mapeamento de riscos: S-1010; totalizadores S-5001/S-5002/S-5013; relatório de riscos/plano de correção.

Não simular inscrição concluída, pagamento ou garantia de vagas. Uma consulta pode abrir painel/formulário local. Sem turma confirmada, a UI deve continuar útil sem criar pressão de urgência.

## In company

Hero voltado ao gestor: “Capacitação para a realidade da sua equipe”. Benefícios organizados em conteúdo, formato e aplicação. Processo: conversa inicial → proposta → realização → acompanhamento, conforme página atual, sem prazo de resposta não verificado.

Formulário de demonstração: nome, e-mail, organização, tema, tamanho da equipe e objetivo. Rótulos persistentes; campos obrigatórios mínimos; mensagens junto ao campo; confirmação visível após validar. O formulário deve informar que a demonstração não envia dados. Não conectar criação de lead, WhatsApp ou e-mail automaticamente.

Adicionar DP, eSocial e folha às áreas do formulário para corresponder ao posicionamento e aos cursos presentes no seed: o seletor atual de InCompany omite essas áreas apesar do posicionamento da Home.

## Nomes de cursos disponíveis em evidências locais

Fonte: `supabase/sql/seed_agenda_2026_segundo_semestre.sql`, linhas 145–337. Os nomes existem no projeto; publicação/disponibilidade comercial atual não foi verificada.

| Nome | Slug |
|---|---|
| Formação de Especialista em Rotinas e Administração de Pessoal | formacao-especialista-rotinas-administracao-pessoal |
| Curso Prático de Atualização do eSocial: Novo Leiaute 1.3 para Órgãos Públicos | curso-pratico-atualizacao-esocial-novo-leiaute-1-3-orgaos-publicos |
| Planejamento da Contratação: ETP, TR, Matriz de Riscos e Plano de Fiscalização | planejamento-contratacao-etp-tr-matriz-riscos-fiscalizacao |
| Relações Interpessoais, Feedback e Mediação de Conflitos | relacoes-interpessoais-feedback-mediacao-conflitos |
| Interpretação dos Requisitos da Norma ISO/IEC 20000-1 | interpretacao-requisitos-iso-iec-20000-1 |
| Auditoria da Folha de Pagamento | auditoria-da-folha-de-pagamento |
| Formação de Especialista em eSocial para Órgãos Públicos: Regimes RGPS/RPPS | formacao-especialista-esocial-orgaos-publicos-rgps-rpps |
| Como Elaborar e Julgar Planilha de Preço de Acordo com a IN nº 05/2017 | elaborar-julgar-planilha-preco-in-05-2017 |
| Tesouro Gerencial Avançado: Dashboards, Relatórios e Gestão Orçamentária | tesouro-gerencial-avancado-dashboards-relatorios-gestao-orcamentaria |
| Redação Oficial e Elaboração de Documentos Técnicos com Foco nas Mais Recentes Alterações | redacao-oficial-documentos-tecnicos-alteracoes-recentes |
| Inteligência Artificial na Execução Orçamentária e Financeira | inteligencia-artificial-execucao-orcamentaria-financeira |
| Formação de Especialista em Folha de Pagamento | formacao-especialista-folha-pagamento |
| Retenção Tributária na Fonte e Contribuições Sociais com a Reforma Tributária | retencao-tributaria-fonte-contribuicoes-sociais-reforma-tributaria |
| Curso Completo de Departamento Pessoal para Administração Pública | curso-completo-departamento-pessoal-administracao-publica |

O próprio seed registra ausência de ementa específica para Inteligência Artificial na Execução Orçamentária e Financeira. Não criar programa para esse curso por inferência. Preferir Auditoria da Folha, DP e eSocial para o primeiro protótipo, pois possuem programa documentado e aderem ao posicionamento mais recorrente do usuário.

## Interações que demonstram a proposta

Buscar “esocial” sem acento → filtrar área → abrir curso → expandir programa → voltar sem perder filtros. Abrir Auditoria da Folha → consultar disponibilidade → ver formulário local. Levar curso para equipe → In company com tema já preenchido. Trocar desktop/mobile e usar menu, filtros e acordeões por teclado.

## Limitações

Esta análise não acessou Supabase, site em produção, operações de matrícula, preços publicados ou documentos originais dos cursos. Os dados locais demonstram conteúdo e estrutura, sem atestar atualidade de ofertas. A extração visual dos impressos cabe à análise de identidade paralela. Não houve alteração no repositório.
