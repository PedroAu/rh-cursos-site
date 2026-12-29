-- Agenda de cursos 2027: 21 cursos novos e 42 turmas.
-- Fonte das turmas: Calendário de Cursos 2027 (Word), com as decisões de
-- 25-26/10/2026 e 26/12/2026. Fonte dos programas: pasta Cursos do Dropbox e,
-- onde não havia programa, propostas de outubro autorizadas em 26/12/2026.
-- Nenhum módulo traz carga horária: a carga aparece por curso e por turma.
-- "Departamento Pessoal do Zero na Prática" (23 a 25/08) não entra: o curso
-- passou a se chamar "Formação em RH: Departamento Pessoal", com turmas próprias.
-- As turmas entram como "Aberta" para receber pré-inscrição, sem cobrança nem
-- reserva de vaga. O Word não informa capacidade; 20 lugares é o valor inicial.
begin;

-- O nome genérico usado no calendário para turmas sem docente definido.
insert into public.instrutor (id, nome, bio, especialidade, status)
values (
  'inst-2027-corpo-docente',
  'Corpo Docente RH Cursos',
  'O instrutor desta turma será informado pela equipe antes do início do curso.',
  'Equipe de instrutores da RH Cursos',
  'Ativo'
)
on conflict (id) do nothing;

create temporary table novo_curso on commit drop as
select *
from jsonb_to_recordset($cursos$[
  {
    "id": "course-2027-reforma-contratacoes-publicas",
    "titulo": "Reforma Tributária nas Contratações Públicas",
    "slug": "reforma-tributaria-nas-contratacoes-publicas",
    "carga_horaria": 16,
    "nivel": "Intermediario",
    "categoria": "Auditoria e Tributária",
    "instrutor": "inst-2026-ester-lima",
    "descricao_curta": "IBS, CBS e Imposto Seletivo no planejamento, no edital, na execução e no reequilíbrio dos contratos públicos.",
    "descricao": "Prepare a equipe de compras e contratos para levar o IBS, a CBS e o Imposto Seletivo ao ciclo da contratação pública, com base na EC 132/2023 e na LC 214/2025, e reduzir o risco de estimativa errada, disputa e desequilíbrio econômico-financeiro.",
    "ementa": [
      {"title": "Reforma tributária do consumo: o que o setor público precisa saber", "description": "Estrutura dos novos tributos, transição e efeitos no dia a dia do órgão.", "topics": ["IBS, CBS e Imposto Seletivo: lógica do novo sistema e transição", "Precificação, cadeia de fornecimento, obrigações acessórias e documentação fiscal", "Interfaces com governança e planejamento", "Atividade: mapa do órgão, com os dez objetos mais críticos"]},
      {"title": "Planejamento da contratação e edital", "description": "Efeitos da reforma na estimativa de preços e nos documentos da contratação.", "topics": ["Estimativa de preços, pesquisa de mercado e critérios de aceitabilidade", "Ajustes em ETP, TR, matriz de riscos e condições de execução", "Cláusulas de atualização e declaração do contratado", "Pontos críticos por objeto: bens, serviços especializados, obras e contratações continuadas", "Oficina: checklist de transição aplicado a um TR modelo"]},
      {"title": "Execução contratual, fiscalização e documentos fiscais", "description": "Recebimento, liquidação, pagamento e gestão de evidências.", "topics": ["Adequações fiscais e documentação eletrônica no recebimento e no pagamento", "Split payment e efeitos no fluxo de caixa do fornecedor", "Documentos e declarações que sustentam a decisão", "Oficina: evidências mínimas de fiscalização por tipo de objeto"]},
      {"title": "Contratos vigentes: reequilíbrio, reajuste e repactuação", "description": "Tratamento dos pedidos do contratado em cenário de mudança tributária.", "topics": ["Equilíbrio econômico-financeiro e hipóteses de revisão", "Lei 14.133/2021: diferença entre reajustamento e repactuação", "Triagem de materialidade e causalidade", "Comprovação com planilhas, notas e memória de cálculo", "Decisão e formalização por termo aditivo ou registro", "Entrega final: plano de ação do órgão para a transição"]}
    ],
    "objetivos": ["Reconhecer os efeitos do IBS, da CBS e do Imposto Seletivo nas contratações do órgão", "Revisar estimativa de preços, ETP, TR e edital para o período de transição", "Definir evidências de fiscalização por tipo de objeto", "Analisar pedidos de reequilíbrio por mudança de carga tributária"],
    "publico_alvo": ["Pregoeiros e agentes de contratação", "Equipes de planejamento da contratação e comissões", "Assessorias jurídicas e controle interno", "Gestores e fiscais de contratos", "Áreas demandantes, orçamento e finanças"],
    "beneficios": ["Material didático", "Certificado"],
    "trilha_ids": ["path-auditoria", "path-public-contabil"],
    "preco_base": 1990.9,
    "modalidades": ["Presencial"],
    "imagem_capa": "/images/courses/auditoria-tributaria.jpg"
  },
  {
    "id": "course-2027-reforma-cbs-ibs",
    "titulo": "Reforma Tributária na Prática — CBS e IBS",
    "slug": "reforma-tributaria-na-pratica-cbs-e-ibs",
    "carga_horaria": 16,
    "nivel": "Intermediario",
    "categoria": "Auditoria e Tributária",
    "instrutor": "inst-2027-corpo-docente",
    "descricao_curta": "CBS, IBS, documentos fiscais, cadastros e plano de adequação das rotinas.",
    "descricao": "Trabalhe os impactos da CBS e do IBS na emissão e conferência de documentos, nos cadastros, nas rotinas fiscais e na articulação com sistemas e fornecedores, com regras de transição, exemplos e simulações.",
    "ementa": [
      {"title": "Fundamentos da reforma e transição", "description": "Do sistema atual ao novo modelo de tributação do consumo.", "topics": ["Extinção de PIS, Cofins, ICMS e ISS e criação da CBS e do IBS", "Imposto Seletivo", "Não cumulatividade e tributação no destino", "Regras de transição"]},
      {"title": "Incidência, alíquotas e regimes", "description": "Regras de incidência e tratamentos diferenciados.", "topics": ["Regras de incidência da CBS e do IBS", "Reduções, alíquota zero e regimes favorecidos", "Simples Nacional", "Cashback e cesta básica"]},
      {"title": "Cadastros e documentos fiscais", "description": "Conferência das informações que sustentam a operação.", "topics": ["Campos e cadastros necessários", "Informação de origem e responsabilidades", "Conferência entre emissão, recebimento e escrituração"]},
      {"title": "Impactos na rotina e nos sistemas", "description": "Efeitos em compras, faturamento e obrigações acessórias.", "topics": ["Fluxos de compras e faturamento", "Requisitos para sistemas e fornecedores", "Cálculo por dentro e cálculo por fora", "Exemplos na indústria, no atacado, no varejo e nos serviços"]},
      {"title": "Plano de adequação", "description": "Priorização das mudanças da área.", "topics": ["Casos de teste e critérios de aceite", "Ações, responsáveis e dependências", "Síntese para a gestão"]}
    ],
    "objetivos": ["Explicar a lógica da CBS, do IBS e da transição", "Mapear os impactos nas operações da área", "Conferir cadastros e documentos fiscais em casos didáticos", "Montar um plano de adequação com responsáveis"],
    "publico_alvo": ["Profissionais fiscais e contábeis", "Equipes financeiras e de faturamento", "Gestores e coordenadores tributários", "Administradores envolvidos na adequação"],
    "beneficios": ["Material didático", "Certificado"],
    "trilha_ids": ["path-auditoria", "path-public-contabil"],
    "preco_base": 1990.9,
    "modalidades": ["Presencial"],
    "imagem_capa": "/images/courses/auditoria-tributaria.jpg"
  },
  {
    "id": "course-2027-prevencao-assedio",
    "titulo": "Prevenção e Combate ao Assédio Moral e Sexual",
    "slug": "prevencao-e-combate-ao-assedio-moral-e-sexual",
    "carga_horaria": 16,
    "nivel": "Basico",
    "categoria": "Pessoas e Liderança",
    "instrutor": "inst-2026-ester-lima",
    "descricao_curta": "Identificação, prevenção, denúncia e apuração do assédio e da discriminação no trabalho.",
    "descricao": "Capacite trabalhadores e gestores para identificar, prevenir e combater o assédio moral, o assédio sexual e a discriminação no trabalho, com base na legislação e em estudos de caso.",
    "ementa": [
      {"title": "Introdução e contexto", "description": "Panorama do tema e impactos nas organizações.", "topics": ["Panorama no Brasil e no mundo", "Efeitos na produtividade, na saúde mental e na imagem institucional"]},
      {"title": "Fundamentos legais e normativos", "description": "Normas que orientam a prevenção e a responsabilização.", "topics": ["CLT e NR-1, NR-5 e NR-17", "Lei 14.457/2022: canais de denúncia e treinamentos", "Constituição Federal e Lei 9.029/1995", "Convenção 190 da OIT como referência internacional", "Códigos de conduta e políticas internas"]},
      {"title": "Conceitos essenciais", "description": "Diferenças entre situações que costumam ser confundidas.", "topics": ["Assédio moral: definição, características e exemplos", "Assédio sexual: definição, tipos e exemplos", "Discriminação, microagressões e vieses inconscientes", "Diferença entre conflito, assédio e gestão autoritária"]},
      {"title": "Identificação de situações de risco", "description": "Sinais, fatores organizacionais e responsabilidades.", "topics": ["Sinais e consequências para vítimas, grupos e organização", "Ambientes e fatores que favorecem o assédio", "Papéis de lideranças e colaboradores"]},
      {"title": "Prevenção: boas práticas e políticas", "description": "Medidas para um ambiente seguro e inclusivo.", "topics": ["Comunicação assertiva e empática", "Código de ética, canais de denúncia e treinamentos periódicos", "Papel do RH e da liderança"]},
      {"title": "Denúncia e apuração", "description": "Fluxo interno com sigilo e proteção.", "topics": ["Fluxo de denúncia e apuração", "Sigilo e proteção contra retaliação", "Princípios de investigação interna", "Apoio às vítimas"]},
      {"title": "Repercussões do assédio", "description": "Efeitos previdenciários, trabalhistas e civis.", "topics": ["Afastamento previdenciário", "Denúncia e inquérito no Ministério Público do Trabalho", "Reclamação trabalhista"]},
      {"title": "Estudo de caso", "description": "Aplicação dos conceitos em situações simuladas.", "topics": ["Simulação de uma denúncia", "Discussão em grupos", "Plano de ação preventivo"]}
    ],
    "objetivos": ["Diferenciar assédio, discriminação, conflito e gestão autoritária", "Reconhecer sinais e fatores de risco", "Conhecer o fluxo de denúncia, sigilo e apuração", "Elaborar um plano de ação preventivo"],
    "publico_alvo": ["Gestores e lideranças", "Profissionais de RH e compliance", "Colaboradores em geral", "Representantes de CIPA, SESMT e comissões de ética", "Consultores e instrutores de SST"],
    "beneficios": ["Material didático", "Certificado"],
    "trilha_ids": ["path-pessoas", "path-public-gestao-pessoas"],
    "preco_base": 679.9,
    "modalidades": ["Presencial", "Online"],
    "imagem_capa": "/images/courses/pessoas-lideranca.jpg"
  },
  {
    "id": "course-2027-lideranca-estrategica",
    "titulo": "Liderança Estratégica e Gestão de Equipes",
    "slug": "lideranca-estrategica-e-gestao-de-equipes",
    "carga_horaria": 16,
    "nivel": "Intermediario",
    "categoria": "Pessoas e Liderança",
    "instrutor": "inst-2026-suely-cobucci",
    "descricao_curta": "Pensamento estratégico, cultura, mudança e orientação a resultados para quem lidera equipes.",
    "descricao": "Desenvolva a liderança com foco no indivíduo, na equipe e na instituição. O curso trabalha pensamento estratégico, cultura organizacional, condução de mudanças, comunicação e acompanhamento de resultados.",
    "ementa": [
      {"title": "Liderança e pensamento estratégico", "description": "O papel do planejamento e da visão estratégica na liderança.", "topics": ["Importância do planejamento estratégico", "Liderança servidora", "Líderes que formam novos líderes", "Elementos e desafios do pensamento estratégico"]},
      {"title": "Cultura organizacional", "description": "Como a cultura se forma e influencia resultados.", "topics": ["Missão, visão e valores", "Fortalecimento da identidade institucional", "Funções da cultura organizacional", "Cultura ética e positiva"]},
      {"title": "O líder na mudança estratégica", "description": "Condução de mudanças com a equipe.", "topics": ["Cultura e poder nas organizações", "Modelagem do processo de mudança", "Criação de uma cultura de mudança", "Gerenciamento de mudanças"]},
      {"title": "Competências da liderança estratégica", "description": "Comunicação, papéis e trabalho em equipe.", "topics": ["Conceito e teorias de liderança", "Liderança e inteligência emocional", "Papéis e responsabilidades", "Comunicação assertiva", "Parceria e trabalho em equipe", "Criatividade na solução de problemas"]},
      {"title": "Orientação a resultados", "description": "Metas, delegação e avaliação de pessoas.", "topics": ["Delegar, compartilhar, direcionar, controlar e motivar", "Definição de metas e controle de resultados", "Comportamento e resultados", "Avaliação de pessoas"]}
    ],
    "objetivos": ["Relacionar a estratégia da organização às prioridades da equipe", "Conduzir mudanças com comunicação clara", "Delegar e acompanhar resultados", "Elaborar planos de desenvolvimento pessoal e profissional"],
    "publico_alvo": ["Gerentes e coordenadores", "Líderes de equipe", "Novos líderes em desenvolvimento"],
    "beneficios": ["Material didático", "Certificado"],
    "trilha_ids": ["path-pessoas", "path-public-gestao-pessoas"],
    "preco_base": 899.9,
    "modalidades": ["Presencial"],
    "imagem_capa": "/images/courses/pessoas-lideranca.jpg"
  },
  {
    "id": "course-2027-esocial-basico",
    "titulo": "eSocial Básico na Prática",
    "slug": "esocial-basico-na-pratica",
    "carga_horaria": 16,
    "nivel": "Basico",
    "categoria": "eSocial",
    "instrutor": "inst-2026-ester-lima",
    "descricao_curta": "Fundamentos, cadastros, rubricas e eventos iniciais do eSocial, com casos didáticos.",
    "descricao": "Comece no eSocial com a preparação dos dados e o início da operação em um único curso. Você relaciona documentos, cadastros e rubricas, organiza os eventos de vínculo, remuneração e pagamento e interpreta retornos básicos em um ciclo simulado.",
    "ementa": [
      {"title": "Fundamentos e documentação oficial", "description": "Papel do eSocial e responsabilidades de cada área.", "topics": ["O eSocial no fluxo de dados de pessoal", "Responsabilidades de RH, DP, contabilidade e SST", "Manual, leiaute e mensagens do sistema", "Prazos e efeitos do envio fora do prazo"]},
      {"title": "Dados, cadastros e rubricas", "description": "Preparação e conferência das informações de origem.", "topics": ["Documentos de vínculo e dados cadastrais", "Cadastro do empregador e dos estabelecimentos", "Tabela de rubricas S-1010", "Origem, completude e inconsistência de dados"]},
      {"title": "Eventos de vínculo, remuneração e pagamento", "description": "Sequência dos eventos do ciclo mensal.", "topics": ["S-2200: admissão e ingresso", "S-2230: afastamento temporário", "S-1200: remuneração", "S-1210: pagamentos", "S-2299: desligamento", "Dependências entre cadastros e eventos"]},
      {"title": "Laboratório de operação e conferência", "description": "Ciclo simulado, do envio à leitura do retorno.", "topics": ["Fluxo didático de envio e retorno", "Leitura de aceitação e rejeição", "Retificação básica e nova conferência", "Checklist de encerramento"]}
    ],
    "objetivos": ["Relacionar documentos de origem, cadastros e rubricas", "Organizar a sequência de eventos de vínculo, remuneração e pagamento", "Interpretar retornos básicos do sistema", "Executar e explicar um ciclo simulado"],
    "publico_alvo": ["Assistentes e analistas de DP e RH que estão começando no eSocial", "Profissionais de pessoal que precisam organizar seus fundamentos", "Contadores e profissionais de escritórios contábeis"],
    "beneficios": ["Material didático", "Certificado"],
    "trilha_ids": ["path-dp", "path-public-esocial"],
    "preco_base": 899.9,
    "modalidades": ["Online", "Presencial"],
    "imagem_capa": "/images/courses/departamento-pessoal-esocial.jpg"
  },
  {
    "id": "course-2027-gestores-mudanca",
    "titulo": "Desenvolvimento de Gestores e Gestão da Mudança",
    "slug": "desenvolvimento-de-gestores-e-gestao-da-mudanca",
    "carga_horaria": 20,
    "nivel": "Intermediario",
    "categoria": "Pessoas e Liderança",
    "instrutor": "inst-2026-suely-cobucci",
    "descricao_curta": "Competências de gestão, condução de equipes e mudança organizacional em formato de oficina.",
    "descricao": "Prepare gestores para administrar pessoas e processos com foco em resultados. O curso combina exposição dialogada, estudos de caso e ferramentas de coaching para apoiar feedback, delegação, metas e condução de mudanças.",
    "ementa": [
      {"title": "O gestor como agente de transformação", "description": "Visão estratégica, estilos de liderança e autoconhecimento.", "topics": ["Contexto organizacional e estilos de liderança", "Comprometimento, ética e alinhamento com a estratégia", "Tendências em gestão de pessoas", "Autoconhecimento e inteligência emocional", "Liderança situacional, coaching e liderança servidora", "Qualidade de vida no ambiente de trabalho"]},
      {"title": "Competências de liderança na gestão das equipes", "description": "Relações, comunicação, delegação e feedback.", "topics": ["Relacionamento interpessoal e respeito às diversidades", "Motivação, cooperação e trabalho em equipe", "Gestão de conflitos e técnicas de negociação", "Prevenção do assédio moral e sexual", "Gestão do tempo e delegação", "Escuta ativa e comunicação assertiva e não violenta", "Feedback e feedforward"]},
      {"title": "Condução de mudanças e gestão de projetos", "description": "Processo de mudança e seus efeitos nas pessoas.", "topics": ["Papel do agente de transformação", "Mobilização da equipe para a mudança", "Inovação e projetos como mudança estratégica", "Impacto da mudança nas pessoas e nas instituições", "Desenvolvimento de novos líderes"]}
    ],
    "objetivos": ["Aplicar ferramentas de feedback, delegação e definição de metas", "Conduzir conversas e conflitos com a equipe", "Planejar a comunicação e o apoio durante uma mudança", "Preparar novos líderes"],
    "publico_alvo": ["Gestores e líderes da administração pública", "Coordenadores e supervisores", "Profissionais em preparação para a gestão"],
    "beneficios": ["Material didático", "Certificado"],
    "trilha_ids": ["path-pessoas", "path-public-gestao-pessoas"],
    "preco_base": 1200.0,
    "modalidades": ["Presencial"],
    "imagem_capa": "/images/courses/pessoas-lideranca.jpg"
  },
  {
    "id": "course-2027-esocial-intermediario",
    "titulo": "eSocial Intermediário — Conferência e Fechamento",
    "slug": "esocial-intermediario-conferencia-e-fechamento",
    "carga_horaria": 24,
    "nivel": "Intermediario",
    "categoria": "eSocial",
    "instrutor": "inst-2026-ester-lima",
    "descricao_curta": "Conferência da folha, conciliação e fechamento do eSocial com evidências.",
    "descricao": "Aprofunde a rotina depois de conhecer a sequência operacional. Você compara folha, eventos e resultados, investiga divergências usuais e conduz a conferência antes e depois do fechamento, com casos didáticos.",
    "ementa": [
      {"title": "Preparação das bases de comparação", "description": "Dados e critérios para uma conferência confiável.", "topics": ["Chaves de empregador, trabalhador, vínculo e período", "Competência e pagamento", "Totalizadores e fontes equivalentes"]},
      {"title": "Conferência de rubricas, remuneração e pagamento", "description": "Revisão de valores e classificações.", "topics": ["Incidências e rubricas", "Totais por vínculo, competência e pagamento", "Diferenças de classificação e de período"]},
      {"title": "Conciliação, fechamento e correções usuais", "description": "Tratamento das divergências mais comuns.", "topics": ["Hipóteses de divergência e testes", "Checklist anterior e posterior ao fechamento", "Fechamento, reabertura e nova conferência", "Relação com DCTFWeb e FGTS Digital"]},
      {"title": "Laboratório de fechamento e pendências", "description": "Resolução de uma competência fictícia.", "topics": ["Decisão com evidência ou pendência registrada", "Responsáveis, encaminhamentos e reprocessamento", "Comunicação do resultado da conferência"]}
    ],
    "objetivos": ["Selecionar fontes comparáveis entre folha e eSocial", "Investigar e justificar divergências usuais", "Conduzir a conferência antes e depois do fechamento", "Controlar pendências com responsáveis e encaminhamentos"],
    "publico_alvo": ["Profissionais de DP e folha que já operam o eSocial", "Contadores e equipes de conferência", "Profissionais de controle interno"],
    "beneficios": ["Material didático", "Certificado"],
    "trilha_ids": ["path-dp", "path-public-esocial"],
    "preco_base": 2990.9,
    "modalidades": ["Presencial", "Online"],
    "imagem_capa": "/images/courses/departamento-pessoal-esocial.jpg"
  },
  {
    "id": "course-2027-qvt",
    "titulo": "Qualidade de Vida no Trabalho — QVT na Prática",
    "slug": "qualidade-de-vida-no-trabalho-qvt-na-pratica",
    "carga_horaria": 16,
    "nivel": "Basico",
    "categoria": "Pessoas e Liderança",
    "instrutor": "inst-2027-corpo-docente",
    "descricao_curta": "Diagnóstico, indicadores e programas de qualidade de vida no trabalho.",
    "descricao": "Desenvolva e implemente práticas de qualidade de vida no trabalho, do diagnóstico à proposta de um programa que possa ser levado para a sua organização.",
    "ementa": [
      {"title": "Introdução à qualidade de vida no trabalho", "description": "Conceitos, indicadores e normas.", "topics": ["Definição e relevância da QVT", "Efeitos no desempenho, no engajamento e na retenção", "Ferramentas de diagnóstico e avaliação", "Turnover, absenteísmo e presenteísmo", "Normas de saúde e segurança no trabalho"]},
      {"title": "Bem-estar físico e mental", "description": "Prevenção, gestão do estresse e inteligência emocional.", "topics": ["Ergonomia e prevenção de doenças ocupacionais", "Fatores de estresse no ambiente de trabalho", "Estratégias de gestão do estresse", "Autocontrole, empatia e regulação emocional"]},
      {"title": "Clima organizacional e relações interpessoais", "description": "Equipes e cultura que favorecem o bem-estar.", "topics": ["Equipes coesas e colaborativas", "Gestão de conflitos e feedback", "Cultura de respeito e inclusão"]},
      {"title": "Práticas e ferramentas de QVT", "description": "Da ideia ao programa.", "topics": ["Desenvolvimento de programas de qualidade de vida", "Iniciativas de bem-estar e pausas", "Desenvolvimento contínuo e planos de carreira", "Proposta de um programa de QVT"]}
    ],
    "objetivos": ["Escolher indicadores e ferramentas de diagnóstico de QVT", "Identificar fatores de estresse e de bem-estar", "Propor ações para clima e relações de trabalho", "Elaborar a proposta de um programa de QVT"],
    "publico_alvo": ["Profissionais de RH", "Líderes e gestores de equipes", "Consultores em gestão de pessoas", "Pessoas interessadas em ambientes de trabalho mais saudáveis"],
    "beneficios": ["Material didático", "Certificado"],
    "trilha_ids": ["path-pessoas", "path-public-gestao-pessoas"],
    "preco_base": 1990.9,
    "modalidades": ["Presencial"],
    "imagem_capa": "/images/courses/pessoas-lideranca.jpg"
  },
  {
    "id": "course-2027-comunicacao-nao-violenta",
    "titulo": "Comunicação Não Violenta no Trabalho",
    "slug": "comunicacao-nao-violenta-no-trabalho",
    "carga_horaria": 8,
    "nivel": "Basico",
    "categoria": "Comunicação e Atendimento",
    "instrutor": "inst-2026-ester-lima",
    "descricao_curta": "Escuta, empatia, pedidos claros e resolução de conflitos no trabalho.",
    "descricao": "Conheça e pratique os fundamentos da Comunicação Não Violenta para desenvolver uma comunicação empática e assertiva, lidar com conflitos e fortalecer relações de respeito.",
    "ementa": [
      {"title": "Fundamentos da Comunicação Não Violenta", "description": "Origem, conceito e os quatro componentes.", "topics": ["Observação sem julgamento", "Identificação e expressão de sentimentos", "Necessidades por trás dos sentimentos", "Pedidos claros e específicos"]},
      {"title": "Empatia e escuta ativa", "description": "Prática de escuta e validação.", "topics": ["Diferença entre ouvir e escutar ativamente", "Validação de sentimentos e necessidades", "Simulações de escuta", "Feedback empático"]},
      {"title": "Autenticidade e assertividade", "description": "Expressão honesta e respeitosa.", "topics": ["Honestidade sem agressão", "Expressão de limites", "Gatilhos emocionais e autoconsciência"]},
      {"title": "Aplicação e resolução de conflitos", "description": "Uso da CNV em situações do trabalho.", "topics": ["CNV em situações de conflito", "Estratégias para evitar escaladas", "Simulações", "Plano de ação individual"]}
    ],
    "objetivos": ["Separar observação de julgamento", "Praticar escuta ativa e feedback empático", "Formular pedidos e limites com clareza", "Usar a CNV em conversas difíceis"],
    "publico_alvo": ["Líderes e educadores", "Profissionais que lidam com equipes e público", "Pessoas que querem melhorar a comunicação no trabalho"],
    "beneficios": ["Material didático", "Certificado"],
    "trilha_ids": ["path-comunicacao", "path-public-comunicacao"],
    "preco_base": 990.9,
    "modalidades": ["Online"],
    "imagem_capa": "/images/courses/comunicacao-atendimento.jpg"
  },
  {
    "id": "course-2027-esocial-avancado",
    "titulo": "eSocial Avançado — Retificações e Auditoria",
    "slug": "esocial-avancado-retificacoes-e-auditoria",
    "carga_horaria": 32,
    "nivel": "Avancado",
    "categoria": "eSocial",
    "instrutor": "inst-2026-ester-lima",
    "descricao_curta": "Retificações, reabertura, testes de auditoria e controles do eSocial.",
    "descricao": "Investigue inconsistências de múltiplas causas, planeje retificações, confira seus efeitos entre competências e organize testes de auditoria e controles preventivos no eSocial, com casos didáticos.",
    "ementa": [
      {"title": "Diagnóstico e dependências entre informações", "description": "Investigação da causa antes da correção.", "topics": ["Inventário de inconsistências e períodos", "Hipóteses e testes de causa", "Dependências entre cadastros, eventos e resultados", "Regras de validação mais recorrentes"]},
      {"title": "Retificações, exclusões e reaberturas", "description": "Escolha e sequência do tratamento.", "topics": ["Diferença entre retificação, exclusão e envio extemporâneo", "Eventos S-3000 e S-1298", "Efeitos entre competências", "Impacto em totalizadores, DCTFWeb e informações fiscais"]},
      {"title": "Auditoria, evidências e controles", "description": "Testes para revisar a rotina.", "topics": ["Seleção de amostras e critérios", "Conferência entre folha, eSocial, DCTFWeb e EFD-Reinf", "Conferência de protocolos, recibos e retornos", "Achados, evidências e responsáveis", "Checklist de conformidade mensal"]},
      {"title": "Laboratório de investigação e nova conferência", "description": "Resolução de um caso complexo.", "topics": ["Síntese de causas e alternativas", "Sequência de tratamento e validação", "Relatório de evidências", "Plano de melhoria dos controles"]}
    ],
    "objetivos": ["Investigar divergências com múltiplas causas", "Planejar retificações e conferir seus efeitos", "Estruturar testes de auditoria e registrar evidências", "Propor controles preventivos para a rotina"],
    "publico_alvo": ["Profissionais experientes de DP e folha", "Contadores e auditores", "Profissionais de controle interno", "Quem já domina a operação e a conciliação do eSocial"],
    "beneficios": ["Material didático", "Certificado"],
    "trilha_ids": ["path-dp", "path-public-esocial"],
    "preco_base": 3990.9,
    "modalidades": ["Presencial", "Online"],
    "imagem_capa": "/images/courses/departamento-pessoal-esocial.jpg"
  },
  {
    "id": "course-2027-atendimento-publico",
    "titulo": "Atendimento ao Público com Qualidade",
    "slug": "atendimento-ao-publico-com-qualidade",
    "carga_horaria": 16,
    "nivel": "Basico",
    "categoria": "Comunicação e Atendimento",
    "instrutor": "inst-2027-corpo-docente",
    "descricao_curta": "Comunicação, jornada do cidadão, canais digitais e gestão de conflitos no atendimento.",
    "descricao": "Desenvolva um atendimento claro e acolhedor nos canais presenciais e digitais, com escuta ativa, linguagem cidadã, tratamento de situações difíceis e acompanhamento da qualidade.",
    "ementa": [
      {"title": "Fundamentos do atendimento em vários canais", "description": "Do atendimento presencial ao digital.", "topics": ["Evolução do atendimento ao cidadão", "Diferença entre multicanal e omnicanal", "Padronização, acessibilidade e redução de filas"]},
      {"title": "Canais e jornada do cidadão", "description": "Mapeamento da experiência de quem é atendido.", "topics": ["Canais presenciais, telefônicos e digitais", "Mapa da jornada e pontos de dificuldade", "Oficina: jornada de um serviço público"]},
      {"title": "Ferramentas digitais e integração", "description": "Recursos para atender com segurança.", "topics": ["Plataformas de atendimento unificado", "Integração entre sistemas públicos", "Uso ético dos dados do cidadão e LGPD", "Acessibilidade digital"]},
      {"title": "Comunicação e linguagem cidadã", "description": "Clareza e empatia em cada contato.", "topics": ["Linguagem clara, simples e inclusiva", "Escuta ativa e perguntas assertivas", "Comunicação verbal e não verbal", "Padronização de respostas e triagem"]},
      {"title": "Conflitos e atendimentos sensíveis", "description": "Condução de situações difíceis.", "topics": ["Emoções próprias e de quem é atendido", "Técnicas para manter a calma", "Mediação e negociação", "Simulações de atendimento"]},
      {"title": "Monitoramento e melhoria contínua", "description": "Indicadores e plano de ação.", "topics": ["Indicadores e pesquisas de satisfação", "Uso do feedback do cidadão", "PDCA aplicado ao atendimento", "Plano de ação para a unidade"]}
    ],
    "objetivos": ["Usar linguagem clara e escuta ativa no atendimento", "Mapear a jornada e os canais de um serviço", "Conduzir situações de conflito com segurança", "Acompanhar indicadores e propor melhorias"],
    "publico_alvo": ["Atendentes e recepcionistas", "Equipes de suporte e relacionamento", "Servidores que atendem o cidadão", "Profissionais com contato direto com o público"],
    "beneficios": ["Material didático", "Certificado"],
    "trilha_ids": ["path-comunicacao", "path-public-comunicacao"],
    "preco_base": 1990.9,
    "modalidades": ["Presencial", "Online"],
    "imagem_capa": "/images/courses/comunicacao-atendimento.jpg"
  },
  {
    "id": "course-2027-nr1-riscos-psicossociais",
    "titulo": "NR-1 e Riscos Psicossociais na Prática",
    "slug": "nr-1-e-riscos-psicossociais-na-pratica",
    "carga_horaria": 16,
    "nivel": "Intermediario",
    "categoria": "Pessoas e Liderança",
    "instrutor": "inst-2026-ester-lima",
    "descricao_curta": "Do diagnóstico ao plano de ação: riscos psicossociais no PGR, conforme a NR-1.",
    "descricao": "Aprenda a identificar, avaliar e controlar os riscos psicossociais no trabalho e a integrá-los ao Programa de Gerenciamento de Riscos, conforme as diretrizes da NR-1.",
    "ementa": [
      {"title": "Fundamentos dos riscos psicossociais", "description": "Conceitos, normas e principais fatores.", "topics": ["Conceitos e impactos na saúde do trabalhador", "NR-1 e o Programa de Gerenciamento de Riscos", "NR-17 e Portaria MTE 1.419/2024", "Organização e carga de trabalho, autonomia e reconhecimento"]},
      {"title": "Identificação e avaliação", "description": "Métodos, instrumentos e matriz de riscos.", "topics": ["Entrevistas, grupos focais e observação", "Questionários e escalas: COPSOQ, JSS e ERI", "Análise ergonômica do trabalho", "Matriz de probabilidade e severidade", "Estudo de caso com inventário de riscos"]},
      {"title": "Principais riscos psicossociais", "description": "Situações que exigem atenção da organização.", "topics": ["Estresse ocupacional e burnout", "Assédio moral e sexual", "Violência no trabalho", "Hiperconectividade, trabalho remoto e insegurança no emprego"]},
      {"title": "Gestão e controle de riscos", "description": "Medidas e plano de ação.", "topics": ["Hierarquia de controles", "Medidas preventivas e corretivas", "Prazos, responsáveis e comunicação", "Redesenho de processos e cargas de trabalho", "Canais de denúncia e acolhimento"]},
      {"title": "Implementação e monitoramento", "description": "Integração ao PGR e acompanhamento.", "topics": ["Documentação e inventário no PGR", "Integração com o PCMSO", "Indicadores e relatórios gerenciais", "Papéis do SESMT, da CIPA e da liderança"]}
    ],
    "objetivos": ["Identificar fatores de risco psicossocial na organização", "Aplicar métodos de avaliação e montar a matriz de riscos", "Elaborar um plano de ação com prazos e responsáveis", "Integrar os riscos psicossociais ao PGR"],
    "publico_alvo": ["Profissionais de RH e gestão de pessoas", "Técnicos e engenheiros de segurança do trabalho", "Profissionais de saúde ocupacional", "Gestores e líderes de equipes", "Consultores organizacionais"],
    "beneficios": ["Material didático", "Certificado"],
    "trilha_ids": ["path-pessoas", "path-public-gestao-pessoas"],
    "preco_base": 899.9,
    "modalidades": ["Presencial"],
    "imagem_capa": "/images/courses/pessoas-lideranca.jpg"
  },
  {
    "id": "course-2027-ia-rh-dp",
    "titulo": "Inteligência Artificial para RH e Departamento Pessoal",
    "slug": "inteligencia-artificial-para-rh-e-departamento-pessoal",
    "carga_horaria": 16,
    "nivel": "Basico",
    "categoria": "Tecnologia e Inovação",
    "instrutor": "inst-2026-ester-lima",
    "descricao_curta": "Uso prático e responsável de IA generativa nas rotinas de RH e DP.",
    "descricao": "Use ferramentas de IA generativa nas rotinas de RH e DP para produzir documentos, organizar informações e apoiar análises, com cuidados de ética, segurança da informação e LGPD. Não é necessário saber programar.",
    "ementa": [
      {"title": "Introdução à IA no trabalho", "description": "Conceitos, aplicações e limites.", "topics": ["IA tradicional, IA generativa e automação", "O que a IA faz bem e o que não deve ser delegado", "Respostas incorretas ou inventadas", "Papel humano na validação"]},
      {"title": "Ferramentas de IA e produtividade", "description": "Escolha da ferramenta para cada tarefa.", "topics": ["Visão geral das principais ferramentas", "Resumos, checklists e cronogramas", "Organização de informações soltas em documentos"]},
      {"title": "Comandos eficazes (prompts)", "description": "Estrutura e refinamento dos pedidos.", "topics": ["Contexto, objetivo, formato e restrições", "Revisão, comparação e síntese", "Modelos de prompts para uso recorrente"]},
      {"title": "Comunicação e documentos", "description": "Produção de textos com revisão humana.", "topics": ["E-mails e comunicados internos", "Atas e relatórios", "Clareza, tom e adequação ao público"]},
      {"title": "Aplicações em RH e DP", "description": "Uso da IA em tarefas da área.", "topics": ["Descrições de cargos", "Perguntas para entrevista", "Políticas internas e treinamentos", "Integração de novos empregados"]},
      {"title": "Análise de dados e apoio à decisão", "description": "Leitura de informações com conferência.", "topics": ["Leitura e resumo de planilhas simples", "Análise de indicadores", "Relatórios gerenciais e planos de ação"]},
      {"title": "Segurança, ética e LGPD", "description": "Regras para um uso responsável.", "topics": ["Dados pessoais, sensíveis e confidenciais", "Vieses e discriminação algorítmica", "Anonimização, validação e revisão humana", "Política interna de uso de IA"]},
      {"title": "Laboratório: plano de aplicação", "description": "Projeto individual para a rotina de trabalho.", "topics": ["Escolha da tarefa e da ferramenta", "Criação do prompt ou fluxo", "Riscos, cuidados e forma de validação"]}
    ],
    "objetivos": ["Escrever comandos claros para tarefas de RH e DP", "Produzir e revisar documentos com apoio de IA", "Reconhecer riscos de sigilo, vieses e informações incorretas", "Montar um plano de uso da IA para a sua rotina"],
    "publico_alvo": ["Profissionais de RH e departamento pessoal", "Assistentes, analistas e coordenadores", "Gestores e consultores"],
    "beneficios": ["Material didático", "Certificado"],
    "trilha_ids": ["path-tech", "path-public-tec"],
    "preco_base": 890.0,
    "modalidades": ["Presencial"],
    "imagem_capa": "/images/courses/tecnologia-inovacao.jpg"
  },
  {
    "id": "course-2027-gestao-fiscal-municipal",
    "titulo": "Gestão Fiscal Municipal na Prática",
    "slug": "gestao-fiscal-municipal-na-pratica",
    "carga_horaria": 24,
    "nivel": "Intermediario",
    "categoria": "Auditoria e Tributária",
    "instrutor": "inst-2027-corpo-docente",
    "descricao_curta": "Orçamento, demonstrativos fiscais, indicadores e transferências na gestão municipal.",
    "descricao": "Relacione planejamento e execução orçamentária, receitas, despesas, relatórios fiscais e transferências. Os exercícios usam fontes oficiais e distinguem os tipos de recursos e seus controles.",
    "ementa": [
      {"title": "Orçamento e registros", "description": "Do planejamento à execução orçamentária.", "topics": ["Relação entre planejamento e execução", "Receitas e despesas no caso municipal", "Período, unidade e estágio do registro", "Origem e integridade dos dados públicos"]},
      {"title": "Demonstrativos fiscais", "description": "Conferência dos relatórios da gestão.", "topics": ["RREO e RGF", "Manual de Demonstrativos Fiscais aplicável", "Conciliação de demonstrativos", "Lacunas e ajustes de fonte"]},
      {"title": "Indicadores para a gestão", "description": "Cálculo e interpretação dos resultados.", "topics": ["Dicionário de indicadores", "Numerador, denominador e período", "Tendência de receitas e despesas", "Limites de interpretação"]},
      {"title": "Transferências e controles", "description": "Acompanhamento por tipo de recurso.", "topics": ["Transferências constitucionais e legais", "Transferências voluntárias", "Identificação da origem do recurso", "Recebimento, uso e evidências"]},
      {"title": "Caso integrado de acompanhamento municipal", "description": "Quadro de execução e plano de acompanhamento.", "topics": ["Quadro de execução e indicadores", "Divergências e responsáveis", "Comunicação à gestão", "Plano de acompanhamento"]}
    ],
    "objetivos": ["Relacionar planejamento, execução e registros orçamentários", "Conferir demonstrativos fiscais", "Calcular e interpretar indicadores com fonte e regra", "Organizar o controle das transferências por tipo de recurso"],
    "publico_alvo": ["Equipes de secretarias municipais de fazenda, finanças e planejamento", "Profissionais de contabilidade pública", "Profissionais de controle interno"],
    "beneficios": ["Material didático", "Certificado"],
    "trilha_ids": ["path-auditoria", "path-public-contabil"],
    "preco_base": 2990.9,
    "modalidades": ["Presencial"],
    "imagem_capa": "/images/courses/auditoria-tributaria.jpg"
  },
  {
    "id": "course-2027-excel-power-query",
    "titulo": "Excel para Departamento Pessoal com Power Query",
    "slug": "excel-para-departamento-pessoal-com-power-query",
    "carga_horaria": 16,
    "nivel": "Intermediario",
    "categoria": "Tecnologia e Inovação",
    "instrutor": "inst-2027-corpo-docente",
    "descricao_curta": "Tratamento, cruzamento e conferência de bases de DP com Excel e Power Query.",
    "descricao": "Organize bases de departamento pessoal com Excel e Power Query. O curso trabalha importação, tratamento, cruzamentos e conferências que podem ser repetidas a cada competência, com dados fictícios.",
    "ementa": [
      {"title": "Organização dos dados", "description": "Estrutura das tabelas e das chaves de DP.", "topics": ["Tabelas e detalhamento dos lançamentos", "Chaves por pessoa, rubrica e competência", "Dicionário de dados"]},
      {"title": "Importação e tratamento com Power Query", "description": "Limpeza e padronização das bases.", "topics": ["Arquivos CSV e XLSX", "Tipos, datas e identificadores", "Nulos, erros e duplicados", "Etapas aplicadas"]},
      {"title": "Cruzamentos e conciliação de DP", "description": "Comparação entre cadastros e lançamentos.", "topics": ["Junções por mais de uma chave", "Cadastro e lançamentos", "Rubricas sem correspondência", "Totais de controle"]},
      {"title": "Atualização por competência", "description": "Rotina que pode ser repetida todo mês.", "topics": ["Organização de arquivos e parâmetros", "Inclusão de novos períodos", "Mudança de estrutura e erro de origem", "Controle de contagem e soma"]},
      {"title": "Entrega e documentação", "description": "Planilha pronta para uso por outra pessoa.", "topics": ["Organização da pasta de trabalho", "Documentação das consultas", "Lista de conferência"]}
    ],
    "objetivos": ["Importar e tratar bases com Power Query", "Cruzar cadastros e lançamentos de DP", "Atualizar a conferência a cada competência", "Documentar a planilha para uso da equipe"],
    "publico_alvo": ["Analistas de DP e folha", "Profissionais de RH que trabalham com planilhas", "Quem já usa tabelas, filtros e fórmulas básicas no Excel"],
    "beneficios": ["Material didático", "Certificado"],
    "trilha_ids": ["path-tech", "path-public-tec"],
    "preco_base": 899.9,
    "modalidades": ["Online"],
    "imagem_capa": "/images/courses/tecnologia-inovacao.jpg"
  },
  {
    "id": "course-2027-lgpd-rh-dp",
    "titulo": "LGPD para RH e Departamento Pessoal",
    "slug": "lgpd-para-rh-e-departamento-pessoal",
    "carga_horaria": 16,
    "nivel": "Intermediario",
    "categoria": "Departamento Pessoal",
    "instrutor": "inst-2026-ester-lima",
    "descricao_curta": "Proteção de dados pessoais nas rotinas de RH e DP.",
    "descricao": "Conheça os conceitos da Lei Geral de Proteção de Dados e o que deve ser implementado nas rotinas de RH e DP para tratar dados de trabalhadores com segurança e reduzir riscos.",
    "ementa": [
      {"title": "Fundamentos da LGPD", "description": "Conceitos, princípios e quem está sujeito à lei.", "topics": ["Fundamentos legais e princípios", "Dados pessoais, sensíveis e anonimização", "Titular, controlador, operador, encarregado e ANPD"]},
      {"title": "Tratamento de dados pessoais", "description": "Requisitos e hipóteses para o tratamento.", "topics": ["Dados pessoais e dados sensíveis", "Dados de crianças e adolescentes", "Consentimento e outras hipóteses legais", "Término do tratamento", "Transferência internacional"]},
      {"title": "LGPD nas rotinas de RH e DP", "description": "Cuidados do recrutamento ao desligamento.", "topics": ["Postura do RH no tratamento de dados", "Dados necessários por tarefa", "Acesso, envio e armazenamento", "Retenção e descarte"]},
      {"title": "Direitos do titular e incidentes", "description": "Atendimento de pedidos e comunicação de vazamentos.", "topics": ["Direitos do titular", "Notificação e etapas da comunicação de vazamento", "Responsabilidade e reparação de danos", "Sanções"]},
      {"title": "Implementação", "description": "Medidas para adequar a rotina.", "topics": ["Boas práticas e governança", "Principais medidas de implementação", "Plano de melhoria com responsáveis"]}
    ],
    "objetivos": ["Reconhecer dados pessoais e sensíveis nas rotinas de RH e DP", "Definir o que coletar, quem acessa e por quanto tempo guardar", "Encaminhar pedidos de titulares e incidentes", "Planejar medidas de adequação à LGPD"],
    "publico_alvo": ["Profissionais de RH, DP e relações trabalhistas", "Advogados e contadores", "Empresários e gestores"],
    "beneficios": ["Material didático", "Certificado"],
    "trilha_ids": ["path-dp", "path-public-esocial"],
    "preco_base": 899.9,
    "modalidades": ["Online", "Presencial"],
    "imagem_capa": "/images/courses/departamento-pessoal-esocial.jpg"
  },
  {
    "id": "course-2027-efd-reinf-dctfweb",
    "titulo": "EFD-Reinf e DCTFWeb na Prática",
    "slug": "efd-reinf-e-dctfweb-na-pratica",
    "carga_horaria": 16,
    "nivel": "Intermediario",
    "categoria": "Auditoria e Tributária",
    "instrutor": "inst-2026-israel-oliveira",
    "descricao_curta": "Eventos da EFD-Reinf, retenções, fechamento e reflexos na DCTFWeb.",
    "descricao": "Entenda as obrigações da EFD-Reinf, sua integração com o eSocial e os efeitos na DCTFWeb, com estudo dos leiautes, das retenções e da conferência das informações.",
    "ementa": [
      {"title": "Fundamentos da EFD-Reinf", "description": "Obrigatoriedade, eventos e relação com outras obrigações.", "topics": ["Contribuintes obrigados e eventos", "Prestadores e contratos que devem ser informados", "Especificidades dos órgãos públicos", "Cruzamento de informações pela Receita Federal", "Efeitos na DCTFWeb"]},
      {"title": "Tabelas e códigos", "description": "Classificação correta dos pagamentos e serviços.", "topics": ["Códigos para pagamentos a pessoas físicas e jurídicas", "Rendimentos de beneficiários no exterior", "Serviços com cessão de mão de obra", "Contribuição sobre a receita bruta"]},
      {"title": "Série R-2000: contribuição previdenciária", "description": "Serviços tomados e prestados.", "topics": ["R-2010: retenção sobre serviços tomados", "R-2020: serviços prestados", "Notas fora do prazo, Simples Nacional e decisões judiciais", "R-2098 e R-2099: reabertura e fechamento"]},
      {"title": "Série R-4000: retenções na fonte", "description": "Pagamentos a pessoas físicas e jurídicas.", "topics": ["R-4010: pessoa física", "R-4020: pessoa jurídica e IN 1.234/2012", "R-4040: beneficiário não identificado", "R-4080: retenção no recebimento", "R-4099: fechamento"]},
      {"title": "Exclusão, totalizadores e conferência", "description": "Leitura dos resultados e correções.", "topics": ["R-9000: exclusão de eventos", "Totalizadores R-9001, R-9005, R-9011 e R-9015", "Conferência com a DCTFWeb"]},
      {"title": "Integração com o eSocial", "description": "Eventos que se relacionam com as retenções.", "topics": ["S-1210: imposto de renda, plano de saúde e dependentes", "S-2501: tributos de processo trabalhista", "Rendimentos recebidos acumuladamente"]}
    ],
    "objetivos": ["Identificar os eventos e as operações que devem ser informados", "Classificar retenções nas séries R-2000 e R-4000", "Conferir totalizadores e resultados na DCTFWeb", "Tratar correções, exclusões e reaberturas"],
    "publico_alvo": ["Equipes fiscais, contábeis e de folha", "Gestores e fiscais de contratos", "Auditores e controladores internos", "Empresas que prestam serviços ao setor público"],
    "beneficios": ["Material didático", "Certificado"],
    "trilha_ids": ["path-auditoria", "path-public-contabil"],
    "preco_base": 1990.9,
    "modalidades": ["Presencial"],
    "imagem_capa": "/images/courses/auditoria-tributaria.jpg"
  },
  {
    "id": "course-2027-fgts-digital-orgaos-publicos",
    "titulo": "FGTS Digital para Órgãos Públicos",
    "slug": "fgts-digital-para-orgaos-publicos",
    "carga_horaria": 8,
    "nivel": "Intermediario",
    "categoria": "Departamento Pessoal",
    "instrutor": "inst-2026-ester-lima",
    "descricao_curta": "FGTS Digital, eSocial e DCTFWeb para órgãos e entidades públicas que recolhem FGTS.",
    "descricao": "Curso voltado a órgãos e entidades públicas que recolhem FGTS. Conheça a gestão digital de guias, procurações e pendências, a relação com o eSocial e os casos próprios do setor público, como a cessão de empregados públicos.",
    "ementa": [
      {"title": "Fundamentos do FGTS Digital", "description": "Objetivo, funcionamento e relação com o eSocial.", "topics": ["O que é o FGTS Digital e quem está obrigado", "FGTS Digital e SEFIP", "Composição dos débitos e evento S-5003", "Competência de apuração e de referência", "Histórico de remunerações para fins rescisórios", "Pagamento via Pix"]},
      {"title": "Procurações", "description": "Acesso e representação no sistema.", "topics": ["Quem pode criar e substabelecer", "Outorgante e outorgado", "Procurações cedidas e recebidas", "Vigência e serviços autorizados"]},
      {"title": "Emissão e gestão de guias", "description": "Tipos de guia, consultas e ajustes.", "topics": ["Guia rápida, mensal, mista e parametrizada", "Guias em lote por estabelecimento e tomador", "Seleção de débitos e vencimento", "Consulta, bloqueio e estorno", "Pagamento em duplicidade", "Recolhimento por via judicial e evento S-2500"]},
      {"title": "Situações do setor público e consultas", "description": "Cessão, reintegração e pendências.", "topics": ["Órgãos públicos com recolhimento de FGTS", "Cessão entre empresas públicas e órgãos", "Reintegração e baixa judicial", "Consulta por vínculo e pendências do empregador", "Parcelamento de débitos"]},
      {"title": "eSocial e base do FGTS", "description": "Informações da folha que formam o débito.", "topics": ["Rubricas S-1010 e incidência de FGTS", "S-1200 e relação com S-1210", "Cessão com ônus do cedente ou do cessionário", "Diferenças entre a folha e o eSocial"]},
      {"title": "DCTFWeb e EFD-Reinf", "description": "Relação com as demais obrigações.", "topics": ["Ajustes de folha e retificação", "Compensação e restituição", "Integração da EFD-Reinf com a DCTFWeb"]},
      {"title": "Parte prática", "description": "Demonstração nos sistemas.", "topics": ["Acesso ao FGTS Digital", "Simulação nos sistemas FGTS Digital e eSocial"]}
    ],
    "objetivos": ["Emitir e conferir guias do FGTS Digital", "Organizar procurações e acessos do órgão", "Tratar cessão, reintegração e pendências", "Relacionar rubricas do eSocial à base do FGTS"],
    "publico_alvo": ["Servidores e empregados públicos de RH, DP e folha", "Contadores e controle interno de órgãos públicos", "Gestores de entidades públicas com empregados celetistas"],
    "beneficios": ["Material didático", "Certificado"],
    "trilha_ids": ["path-dp", "path-public-esocial"],
    "preco_base": 990.9,
    "modalidades": ["Presencial", "Online"],
    "imagem_capa": "/images/courses/departamento-pessoal-esocial.jpg"
  },
  {
    "id": "course-2027-fgts-digital-empresas",
    "titulo": "FGTS Digital para Empresas Privadas",
    "slug": "fgts-digital-para-empresas-privadas",
    "carga_horaria": 8,
    "nivel": "Intermediario",
    "categoria": "Departamento Pessoal",
    "instrutor": "inst-2026-ester-lima",
    "descricao_curta": "Guias, procurações, rescisões e pendências do FGTS Digital para empresas.",
    "descricao": "Curso voltado a empresas e escritórios contábeis. Aprenda a gestão digital do FGTS, da base de cálculo à emissão das guias, com procurações, rescisões, consultas e parcelamento de débitos.",
    "ementa": [
      {"title": "Fundamentos do FGTS Digital", "description": "Objetivo, funcionamento e relação com o eSocial.", "topics": ["O que é o FGTS Digital e quem está obrigado", "FGTS Digital e SEFIP", "Composição dos débitos e evento S-5003", "Competência de apuração e de referência", "Histórico de remunerações para fins rescisórios", "Pagamento via Pix"]},
      {"title": "Procurações", "description": "Acesso e representação no sistema.", "topics": ["Quem pode criar e substabelecer", "Outorgante e outorgado", "Procurações cedidas e recebidas", "Vigência e serviços autorizados"]},
      {"title": "Emissão e gestão de guias", "description": "Tipos de guia, consultas e ajustes.", "topics": ["Guia rápida, mensal, mista e parametrizada", "Guias em lote por estabelecimento e tomador", "Seleção de débitos e vencimento", "Consulta, bloqueio e estorno", "Pagamento em duplicidade", "Remunerações para fins rescisórios"]},
      {"title": "Situações especiais, consultas e parcelamento", "description": "Regularidade do empregador.", "topics": ["Cessão de empregados entre empresas", "Reintegração e baixa judicial", "Consulta por vínculo e por competência", "Pendências do empregador", "Parcelamento de débitos"]}
    ],
    "objetivos": ["Emitir e conferir guias do FGTS Digital", "Organizar procurações e acessos da empresa", "Conferir remunerações para fins rescisórios", "Consultar pendências e parcelar débitos"],
    "publico_alvo": ["Profissionais de RH e departamento pessoal", "Contadores e escritórios de contabilidade", "Donos de pequenas e médias empresas", "Consultores trabalhistas"],
    "beneficios": ["Material didático", "Certificado"],
    "trilha_ids": ["path-dp", "path-public-esocial"],
    "preco_base": 449.9,
    "modalidades": ["Presencial", "Online"],
    "imagem_capa": "/images/courses/departamento-pessoal-esocial.jpg"
  },
  {
    "id": "course-2027-power-bi-rh",
    "titulo": "Power BI para RH — Indicadores e Dashboards",
    "slug": "power-bi-para-rh-indicadores-e-dashboards",
    "carga_horaria": 24,
    "nivel": "Basico",
    "categoria": "Tecnologia e Inovação",
    "instrutor": "inst-2027-corpo-docente",
    "descricao_curta": "Indicadores de RH e dashboards no Power BI, da importação dos dados à publicação.",
    "descricao": "Transforme dados de RH em relatórios e dashboards interativos. O curso percorre importação, tratamento, modelagem, medidas, visualização e compartilhamento, mesmo para quem nunca usou o Power BI.",
    "ementa": [
      {"title": "Introdução ao Power BI e aos indicadores de RH", "description": "Conceitos de análise de dados aplicados à área.", "topics": ["Fundamentos de Business Intelligence", "Power BI Desktop e Power BI Online", "Dicionário de indicadores de RH", "População, período e fontes dos dados"]},
      {"title": "Instalação e navegação", "description": "Primeiros passos no Power BI Desktop.", "topics": ["Instalação e requisitos", "Dados, relatórios e painéis", "Menus e funções básicas"]},
      {"title": "Importação de dados", "description": "Conexão com diferentes fontes.", "topics": ["Arquivos Excel, texto e CSV", "Páginas web, Access e XML", "Boas práticas para fontes de dados"]},
      {"title": "Modelagem e transformação", "description": "Tratamento e relacionamento das tabelas.", "topics": ["Edição e limpeza dos dados", "Colunas personalizadas e combinações", "Relacionamentos e tabela de datas", "Medidas simples, percentuais e rankings"]},
      {"title": "Linguagens DAX e M", "description": "Cálculos e transformações.", "topics": ["Conceitos básicos de DAX", "Uso da linguagem M no tratamento de dados", "Diferenças e finalidades"]},
      {"title": "Relatórios e dashboards", "description": "Construção de painéis claros e interativos.", "topics": ["Cartões, gráficos, mapas e tabelas", "Filtros e segmentações", "Detalhamento e organização visual", "Indicadores (KPIs)"]},
      {"title": "Publicação e compartilhamento", "description": "Entrega do painel com segurança.", "topics": ["Publicação no Power BI Service", "Formas de compartilhamento", "Governança e cuidados com dados de pessoas"]}
    ],
    "objetivos": ["Importar, tratar e modelar dados no Power BI", "Criar medidas e indicadores básicos com DAX", "Construir dashboards interativos de RH", "Publicar e compartilhar relatórios com segurança"],
    "publico_alvo": ["Profissionais de RH e DP", "Analistas administrativos e iniciantes em dados", "Gestores que acompanham indicadores", "Gestores públicos"],
    "beneficios": ["Material didático", "Certificado"],
    "trilha_ids": ["path-tech", "path-public-tec"],
    "preco_base": 2990.9,
    "modalidades": ["Presencial"],
    "imagem_capa": "/images/courses/tecnologia-inovacao.jpg"
  },
  {
    "id": "course-2027-folha-pagamento-pratica",
    "titulo": "Folha de Pagamento na Prática",
    "slug": "folha-de-pagamento-na-pratica",
    "carga_horaria": 16,
    "nivel": "Intermediario",
    "categoria": "Departamento Pessoal",
    "instrutor": "inst-2026-jose-carlos",
    "descricao_curta": "Cálculos de folha, férias, 13º e rescisão, com eSocial e conferência.",
    "descricao": "Elabore e confira a folha de pagamento a partir dos cálculos trabalhistas. O curso conecta jornada, remuneração, férias, 13º salário, rescisão e obrigações do eSocial ao fechamento da folha.",
    "ementa": [
      {"title": "Jornada de trabalho e repouso", "description": "Regras que afetam o cálculo.", "topics": ["Compensação, prorrogação e banco de horas", "Descansos e trabalho noturno", "Registro de ponto e Portaria 671/2021", "Jornadas flexíveis"]},
      {"title": "Remuneração e folha de pagamento", "description": "Cálculo de proventos, descontos e bases.", "topics": ["Mensalista, horista e horas extras", "Periculosidade, insalubridade e adicional noturno", "Reflexos no DSR", "INSS, IRRF e FGTS", "Consignado, pensão e outros descontos"]},
      {"title": "Férias e 13º salário", "description": "Períodos, parcelas e simulações.", "topics": ["Períodos aquisitivo e concessivo", "Abono e parcelamento", "Parcelas do 13º salário", "Simulações de cálculo"]},
      {"title": "Rescisões contratuais", "description": "Direitos, prazos e verbas.", "topics": ["Modalidades de rescisão e aviso prévio", "Prazo para quitação", "Reflexos das remunerações variáveis", "Cálculos rescisórios e guia do FGTS"]},
      {"title": "eSocial na rotina da folha", "description": "Eventos, fechamento e integração.", "topics": ["Tabela S-1010 e reflexos das rubricas", "S-1200, S-1210, S-2299 e S-2399", "Fechamento e reabertura", "DCTFWeb e FGTS Digital", "Totalizadores do eSocial"]},
      {"title": "Auditoria e prevenção de riscos", "description": "Conferência mensal da folha.", "topics": ["Checklist mensal de auditoria", "Riscos de autuação e cruzamentos", "Simulação de fiscalização"]}
    ],
    "objetivos": ["Calcular folha, férias, 13º e rescisão", "Conferir bases de INSS, IRRF e FGTS", "Relacionar rubricas da folha aos eventos do eSocial", "Usar um checklist mensal de conferência"],
    "publico_alvo": ["Analistas de folha e DP", "Contadores e escritórios contábeis", "Profissionais de RH que conferem a folha"],
    "beneficios": ["Material didático", "Certificado"],
    "trilha_ids": ["path-dp", "path-public-esocial"],
    "preco_base": 1990.9,
    "modalidades": ["Online"],
    "imagem_capa": "/images/courses/departamento-pessoal-esocial.jpg"
  }
]$cursos$::jsonb) as c(
  id text, titulo text, slug text, carga_horaria integer, nivel text, categoria text,
  instrutor text, descricao_curta text, descricao text, ementa jsonb, objetivos jsonb,
  publico_alvo jsonb, beneficios jsonb, trilha_ids text[], preco_base numeric,
  modalidades text[], imagem_capa text
);

insert into public.curso (
  id, titulo, slug, descricao_curta, descricao, ementa, objetivos, beneficios,
  publico_alvo, carga_horaria, modalidade, modalidades, nivel, categoria,
  trilha_id, trilha_nome, preco_base, status, destaque, imagem_capa
)
select
  c.id, c.titulo, c.slug, c.descricao_curta, c.descricao, c.ementa, c.objetivos, c.beneficios,
  c.publico_alvo, c.carga_horaria, c.modalidades[1]::public.modalidade_curso,
  c.modalidades::public.modalidade_curso[], c.nivel::public.nivel_curso, c.categoria,
  t.id, t.nome, c.preco_base, 'Ativo', false, c.imagem_capa
from novo_curso as c
left join lateral (
  -- A primeira trilha é a de produção; a segunda cobre bancos só com migrations.
  select id, nome
  from public.trilha
  where id = any (c.trilha_ids)
  order by array_position(c.trilha_ids, id::text)
  limit 1
) as t on true
on conflict do nothing;

insert into public.curso_instrutor (curso_id, instrutor_id, principal)
select c.id, i.id, true
from novo_curso as n
join public.curso as c on c.id = n.id
join public.instrutor as i on i.id = n.instrutor
on conflict do nothing;

-- "O que você vai aprender": os objetivos do curso. Sem isso a página usaria
-- os benefícios (material e certificado) nessa seção.
insert into public.curso_public_content (curso_id, highlights, published)
select
  c.id,
  (
    select jsonb_agg(jsonb_build_object('title', o.objetivo, 'description', '') order by o.ordem)
    from jsonb_array_elements_text(n.objetivos) with ordinality as o(objetivo, ordem)
  ),
  true
from novo_curso as n
join public.curso as c on c.id = n.id
on conflict (curso_id) do nothing;

-- Páginas que já existiam: carga nova e modalidades das turmas de 2027.
update public.curso
set carga_horaria = 32,
    updated_at = now()
where slug = 'curso-de-departamento-pessoal-completo-para-administracao-publica'
  and deleted_at is null;

create temporary table nova_turma on commit drop as
select *
from jsonb_to_recordset($turmas$[
  {"id": "agenda-2027-01", "curso_slug": "reforma-tributaria-nas-contratacoes-publicas", "instrutor_id": "inst-2026-ester-lima", "data_inicio": "2027-01-25", "data_fim": "2027-01-26", "carga_horaria": 16, "horario": "8h30 às 17h30", "preco_turma": 1990.9, "modalidade": "Presencial", "local": "Brasília - DF"},
  {"id": "agenda-2027-02", "curso_slug": "prevencao-e-combate-ao-assedio-moral-e-sexual", "instrutor_id": "inst-2026-ester-lima", "data_inicio": "2027-02-04", "data_fim": "2027-02-05", "carga_horaria": 12, "horario": "8h30 às 15h30", "preco_turma": 679.9, "modalidade": "Hibrido", "local": "Brasília - DF"},
  {"id": "agenda-2027-03", "curso_slug": "lideranca-estrategica-e-gestao-de-equipes", "instrutor_id": "inst-2026-suely-cobucci", "data_inicio": "2027-02-18", "data_fim": "2027-02-19", "carga_horaria": 16, "horario": "8h30 às 17h30", "preco_turma": 899.9, "modalidade": "Presencial", "local": "Brasília - DF"},
  {"id": "agenda-2027-04", "curso_slug": "esocial-basico-na-pratica", "instrutor_id": "inst-2026-ester-lima", "data_inicio": "2027-02-22", "data_fim": "2027-02-23", "carga_horaria": 16, "horario": "8h30 às 17h30", "preco_turma": 899.9, "modalidade": "Online", "local": "Online"},
  {"id": "agenda-2027-05", "curso_slug": "curso-de-departamento-pessoal-completo-para-administracao-publica", "instrutor_id": "inst-2026-ester-lima", "data_inicio": "2027-03-01", "data_fim": "2027-03-04", "carga_horaria": 32, "horario": "8h30 às 17h30", "preco_turma": 3990.9, "modalidade": "Hibrido", "local": "Brasília - DF"},
  {"id": "agenda-2027-06", "curso_slug": "desenvolvimento-de-gestores-e-gestao-da-mudanca", "instrutor_id": "inst-2026-suely-cobucci", "data_inicio": "2027-03-01", "data_fim": "2027-03-03", "carga_horaria": 20, "horario": "8h30 às 17h30", "preco_turma": 1200.0, "modalidade": "Presencial", "local": "Brasília - DF"},
  {"id": "agenda-2027-07", "curso_slug": "prevencao-e-combate-ao-assedio-moral-e-sexual", "instrutor_id": "inst-2026-ester-lima", "data_inicio": "2027-03-17", "data_fim": "2027-03-18", "carga_horaria": 16, "horario": "8h30 às 17h", "preco_turma": 679.9, "modalidade": "Online", "local": "Online"},
  {"id": "agenda-2027-08", "curso_slug": "esocial-intermediario-conferencia-e-fechamento", "instrutor_id": "inst-2026-ester-lima", "data_inicio": "2027-03-22", "data_fim": "2027-03-24", "carga_horaria": 24, "horario": "8h30 às 17h30", "preco_turma": 2990.9, "modalidade": "Presencial", "local": "Brasília - DF"},
  {"id": "agenda-2027-09", "curso_slug": "curso-de-formacao-de-especialista-em-folha-de-pagamento", "instrutor_id": "inst-2026-jose-carlos", "data_inicio": "2027-04-01", "data_fim": "2027-04-02", "carga_horaria": 16, "horario": "8h30 às 17h30", "preco_turma": 899.9, "modalidade": "Online", "local": "Online"},
  {"id": "agenda-2027-10", "curso_slug": "qualidade-de-vida-no-trabalho-qvt-na-pratica", "instrutor_id": "inst-2027-corpo-docente", "data_inicio": "2027-04-05", "data_fim": "2027-04-06", "carga_horaria": 16, "horario": "8h30 às 17h30", "preco_turma": 1990.9, "modalidade": "Presencial", "local": "Brasília - DF"},
  {"id": "agenda-2027-11", "curso_slug": "comunicacao-nao-violenta-no-trabalho", "instrutor_id": "inst-2026-ester-lima", "data_inicio": "2027-04-08", "data_fim": "2027-04-08", "carga_horaria": 8, "horario": "8h30 às 17h30", "preco_turma": 990.9, "modalidade": "Online", "local": "Online"},
  {"id": "agenda-2027-12", "curso_slug": "curso-de-auditoria-da-folha-de-pagamento", "instrutor_id": "inst-2027-corpo-docente", "data_inicio": "2027-04-12", "data_fim": "2027-04-13", "carga_horaria": 16, "horario": "8h30 às 17h30", "preco_turma": 1990.9, "modalidade": "Presencial", "local": "Brasília - DF"},
  {"id": "agenda-2027-13", "curso_slug": "curso-de-retencao-tributaria-na-fonte-e-contribuicoes-sociais-com-a-reforma-tributaria", "instrutor_id": "inst-2026-israel-oliveira", "data_inicio": "2027-04-15", "data_fim": "2027-04-16", "carga_horaria": 16, "horario": "8h30 às 17h30", "preco_turma": 1990.9, "modalidade": "Hibrido", "local": "Local a confirmar"},
  {"id": "agenda-2027-14", "curso_slug": "esocial-avancado-retificacoes-e-auditoria", "instrutor_id": "inst-2026-ester-lima", "data_inicio": "2027-04-26", "data_fim": "2027-04-29", "carga_horaria": 32, "horario": "8h30 às 17h30", "preco_turma": 3990.9, "modalidade": "Hibrido", "local": "Brasília - DF"},
  {"id": "agenda-2027-15", "curso_slug": "atendimento-ao-publico-com-qualidade", "instrutor_id": "inst-2027-corpo-docente", "data_inicio": "2027-05-03", "data_fim": "2027-05-04", "carga_horaria": 16, "horario": "8h30 às 17h30", "preco_turma": 1990.9, "modalidade": "Hibrido", "local": "Brasília - DF"},
  {"id": "agenda-2027-16", "curso_slug": "curso-de-relacoes-interpessoais-feedback-e-mediacao-de-conflitos", "instrutor_id": "inst-2027-corpo-docente", "data_inicio": "2027-05-06", "data_fim": "2027-05-07", "carga_horaria": 16, "horario": "8h30 às 17h30", "preco_turma": 1990.9, "modalidade": "Presencial", "local": "São Paulo - SP"},
  {"id": "agenda-2027-17", "curso_slug": "esocial-avancado-retificacoes-e-auditoria", "instrutor_id": "inst-2026-ester-lima", "data_inicio": "2027-05-11", "data_fim": "2027-05-14", "carga_horaria": 32, "horario": "8h30 às 17h30", "preco_turma": 3990.9, "modalidade": "Presencial", "local": "São Paulo - SP"},
  {"id": "agenda-2027-18", "curso_slug": "nr-1-e-riscos-psicossociais-na-pratica", "instrutor_id": "inst-2026-ester-lima", "data_inicio": "2027-05-17", "data_fim": "2027-05-18", "carga_horaria": 16, "horario": "8h30 às 17h", "preco_turma": 899.9, "modalidade": "Presencial", "local": "Brasília - DF"},
  {"id": "agenda-2027-19", "curso_slug": "inteligencia-artificial-para-rh-e-departamento-pessoal", "instrutor_id": "inst-2026-ester-lima", "data_inicio": "2027-05-24", "data_fim": "2027-05-25", "carga_horaria": 16, "horario": "8h30 às 17h30", "preco_turma": 899.9, "modalidade": "Presencial", "local": "Brasília - DF"},
  {"id": "agenda-2027-20", "curso_slug": "gestao-fiscal-municipal-na-pratica", "instrutor_id": "inst-2027-corpo-docente", "data_inicio": "2027-06-07", "data_fim": "2027-06-09", "carga_horaria": 24, "horario": "8h30 às 17h30", "preco_turma": 2990.9, "modalidade": "Presencial", "local": "Rio de Janeiro - RJ"},
  {"id": "agenda-2027-21", "curso_slug": "excel-para-departamento-pessoal-com-power-query", "instrutor_id": "inst-2027-corpo-docente", "data_inicio": "2027-06-21", "data_fim": "2027-06-22", "carga_horaria": 16, "horario": "8h30 às 17h30", "preco_turma": 899.9, "modalidade": "Online", "local": "Online"},
  {"id": "agenda-2027-22", "curso_slug": "lgpd-para-rh-e-departamento-pessoal", "instrutor_id": "inst-2026-ester-lima", "data_inicio": "2027-06-28", "data_fim": "2027-06-29", "carga_horaria": 16, "horario": "8h30 às 17h30", "preco_turma": 899.9, "modalidade": "Online", "local": "Online"},
  {"id": "agenda-2027-23", "curso_slug": "curso-de-formacao-de-especialista-em-rotinas-e-administracao-de-pessoal", "instrutor_id": "inst-2026-jose-carlos", "data_inicio": "2027-07-13", "data_fim": "2027-07-16", "carga_horaria": 16, "horario": "8h30 às 12h30", "preco_turma": 1990.9, "modalidade": "Online", "local": "Online"},
  {"id": "agenda-2027-24", "curso_slug": "efd-reinf-e-dctfweb-na-pratica", "instrutor_id": "inst-2026-israel-oliveira", "data_inicio": "2027-07-21", "data_fim": "2027-07-22", "carga_horaria": 16, "horario": "8h30 às 17h30", "preco_turma": 1990.9, "modalidade": "Presencial", "local": "São Paulo - SP"},
  {"id": "agenda-2027-25", "curso_slug": "atendimento-ao-publico-com-qualidade", "instrutor_id": "inst-2027-corpo-docente", "data_inicio": "2027-07-26", "data_fim": "2027-07-27", "carga_horaria": 16, "horario": "8h30 às 17h30", "preco_turma": 1990.9, "modalidade": "Presencial", "local": "Brasília - DF"},
  {"id": "agenda-2027-26", "curso_slug": "curso-de-retencao-tributaria-na-fonte-e-contribuicoes-sociais-com-a-reforma-tributaria", "instrutor_id": "inst-2026-israel-oliveira", "data_inicio": "2027-08-09", "data_fim": "2027-08-10", "carga_horaria": 16, "horario": "8h30 às 17h30", "preco_turma": 1990.9, "modalidade": "Online", "local": "Online"},
  {"id": "agenda-2027-27", "curso_slug": "nr-1-e-riscos-psicossociais-na-pratica", "instrutor_id": "inst-2026-ester-lima", "data_inicio": "2027-08-16", "data_fim": "2027-08-17", "carga_horaria": 16, "horario": "8h30 às 17h30", "preco_turma": 899.9, "modalidade": "Presencial", "local": "Brasília - DF"},
  {"id": "agenda-2027-29", "curso_slug": "esocial-basico-na-pratica", "instrutor_id": "inst-2026-ester-lima", "data_inicio": "2027-08-26", "data_fim": "2027-08-27", "carga_horaria": 16, "horario": "8h30 às 17h30", "preco_turma": 1990.9, "modalidade": "Presencial", "local": "Brasília - DF"},
  {"id": "agenda-2027-30", "curso_slug": "curso-de-interpretacao-dos-requisitos-da-norma-iso-iec-20000-1", "instrutor_id": "inst-2026-welligton-monaco", "data_inicio": "2027-09-09", "data_fim": "2027-09-10", "carga_horaria": 16, "horario": "8h30 às 17h30", "preco_turma": 1990.9, "modalidade": "Online", "local": "Online"},
  {"id": "agenda-2027-31", "curso_slug": "reforma-tributaria-na-pratica-cbs-e-ibs", "instrutor_id": "inst-2027-corpo-docente", "data_inicio": "2027-09-16", "data_fim": "2027-09-17", "carga_horaria": 16, "horario": "8h30 às 17h30", "preco_turma": 1990.9, "modalidade": "Presencial", "local": "Brasília - DF"},
  {"id": "agenda-2027-32", "curso_slug": "curso-de-auditoria-da-folha-de-pagamento", "instrutor_id": "inst-2026-jose-carlos", "data_inicio": "2027-09-20", "data_fim": "2027-09-23", "carga_horaria": 16, "horario": "13h30 às 17h30", "preco_turma": 1990.9, "modalidade": "Online", "local": "Online"},
  {"id": "agenda-2027-33-publico", "curso_slug": "fgts-digital-para-orgaos-publicos", "instrutor_id": "inst-2026-ester-lima", "data_inicio": "2027-09-24", "data_fim": "2027-09-24", "carga_horaria": 8, "horario": "8h30 às 17h30", "preco_turma": 990.9, "modalidade": "Hibrido", "local": "Brasília - DF"},
  {"id": "agenda-2027-33-privado", "curso_slug": "fgts-digital-para-empresas-privadas", "instrutor_id": "inst-2026-ester-lima", "data_inicio": "2027-09-24", "data_fim": "2027-09-24", "carga_horaria": 8, "horario": "8h30 às 17h30", "preco_turma": 449.9, "modalidade": "Hibrido", "local": "Brasília - DF"},
  {"id": "agenda-2027-34", "curso_slug": "power-bi-para-rh-indicadores-e-dashboards", "instrutor_id": "inst-2027-corpo-docente", "data_inicio": "2027-09-27", "data_fim": "2027-09-29", "carga_horaria": 24, "horario": "8h30 às 17h30", "preco_turma": 2990.9, "modalidade": "Presencial", "local": "Brasília - DF"},
  {"id": "agenda-2027-35", "curso_slug": "lgpd-para-rh-e-departamento-pessoal", "instrutor_id": "inst-2026-ester-lima", "data_inicio": "2027-10-04", "data_fim": "2027-10-05", "carga_horaria": 16, "horario": "8h30 às 17h", "preco_turma": 1990.9, "modalidade": "Presencial", "local": "Rio de Janeiro - RJ"},
  {"id": "agenda-2027-36", "curso_slug": "folha-de-pagamento-na-pratica", "instrutor_id": "inst-2026-jose-carlos", "data_inicio": "2027-10-18", "data_fim": "2027-10-21", "carga_horaria": 16, "horario": "13h30 às 17h30", "preco_turma": 1990.9, "modalidade": "Online", "local": "Online"},
  {"id": "agenda-2027-37", "curso_slug": "esocial-avancado-retificacoes-e-auditoria", "instrutor_id": "inst-2026-ester-lima", "data_inicio": "2027-10-25", "data_fim": "2027-10-28", "carga_horaria": 32, "horario": "8h30 às 17h30", "preco_turma": 3990.9, "modalidade": "Presencial", "local": "Brasília - DF"},
  {"id": "agenda-2027-38", "curso_slug": "curso-de-departamento-pessoal-completo-para-administracao-publica", "instrutor_id": "inst-2026-ester-lima", "data_inicio": "2027-11-08", "data_fim": "2027-11-11", "carga_horaria": 32, "horario": "8h30 às 17h30", "preco_turma": 3990.9, "modalidade": "Hibrido", "local": "Local a confirmar"},
  {"id": "agenda-2027-39", "curso_slug": "curso-de-retencao-tributaria-na-fonte-e-contribuicoes-sociais-com-a-reforma-tributaria", "instrutor_id": "inst-2026-israel-oliveira", "data_inicio": "2027-11-18", "data_fim": "2027-11-19", "carga_horaria": 16, "horario": "8h30 às 17h30", "preco_turma": 1990.9, "modalidade": "Presencial", "local": "Brasília - DF"},
  {"id": "agenda-2027-40", "curso_slug": "esocial-avancado-retificacoes-e-auditoria", "instrutor_id": "inst-2026-ester-lima", "data_inicio": "2027-11-22", "data_fim": "2027-11-25", "carga_horaria": 32, "horario": "8h30 às 17h30", "preco_turma": 3990.9, "modalidade": "Hibrido", "local": "Rio de Janeiro - RJ"},
  {"id": "agenda-2027-41", "curso_slug": "esocial-intermediario-conferencia-e-fechamento", "instrutor_id": "inst-2026-ester-lima", "data_inicio": "2027-12-06", "data_fim": "2027-12-08", "carga_horaria": 24, "horario": "8h30 às 17h30", "preco_turma": 2990.9, "modalidade": "Hibrido", "local": "Brasília - DF"},
  {"id": "agenda-2027-42", "curso_slug": "inteligencia-artificial-para-rh-e-departamento-pessoal", "instrutor_id": "inst-2026-ester-lima", "data_inicio": "2027-12-09", "data_fim": "2027-12-10", "carga_horaria": 16, "horario": "8h30 às 17h", "preco_turma": 890.0, "modalidade": "Presencial", "local": "Brasília - DF"}
]$turmas$::jsonb) as t(
  id text, curso_slug text, instrutor_id text, data_inicio date, data_fim date,
  carga_horaria integer, horario text, preco_turma numeric, modalidade text, local text
);

update public.curso as c
set modalidades = c.modalidades || novas.lista,
    updated_at = now()
from (
  select t.curso_slug, array_agg(distinct m.modalidade::public.modalidade_curso) as lista
  from nova_turma as t
  cross join lateral unnest(
    case when t.modalidade = 'Hibrido' then array['Presencial', 'Online'] else array[t.modalidade] end
  ) as m(modalidade)
  join public.curso as atual on atual.slug = t.curso_slug
  where not m.modalidade::public.modalidade_curso = any (atual.modalidades)
  group by t.curso_slug
) as novas
where c.slug = novas.curso_slug
  and c.deleted_at is null;

insert into public.turma (
  id, curso_id, instrutor_id, data_inicio, data_fim, carga_horaria, horario, local,
  vagas_total, preco_turma, modalidade, status
)
select
  t.id, c.id, i.id, t.data_inicio, t.data_fim,
  -- Nula quando é igual à do curso, para acompanhar mudanças feitas no admin.
  nullif(t.carga_horaria, c.carga_horaria), t.horario, t.local,
  20, t.preco_turma, t.modalidade::public.modalidade_curso, 'Aberta'::public.status_turma
from nova_turma as t
join public.curso as c on c.slug = t.curso_slug and c.deleted_at is null
left join public.instrutor as i on i.id = t.instrutor_id
on conflict (id) do nothing;

-- Falha em vez de publicar pela metade. Bancos criados só com migrations não
-- têm os sete cursos de 2026; neles, só as turmas dos cursos novos são exigidas.
do $verificacao$
declare
  ausentes text;
begin
  select string_agg(distinct t.curso_slug, ', ') into ausentes
  from nova_turma as t
  where not exists (select 1 from public.curso as c where c.slug = t.curso_slug and c.deleted_at is null);

  if ausentes is not null then
    raise warning 'agenda 2027: turmas não gravadas por falta do curso: %', ausentes;
  end if;

  if exists (
    select 1 from novo_curso as n
    where not exists (select 1 from public.curso as c where c.id = n.id and c.slug = n.slug)
  ) then
    raise exception 'agenda 2027: há curso novo que não foi gravado';
  end if;

  if exists (
    select 1 from nova_turma as t
    where exists (select 1 from public.curso as c where c.slug = t.curso_slug and c.deleted_at is null)
      and not exists (select 1 from public.turma as g where g.id = t.id)
  ) then
    raise exception 'agenda 2027: há turma que não foi gravada';
  end if;
end;
$verificacao$;

commit;
